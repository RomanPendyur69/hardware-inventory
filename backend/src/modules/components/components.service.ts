import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CollectorService } from '../collector/collector.service';
import { DevicesService } from '../devices/devices.service';
import { EventsService } from '../events/events.service';
import { EventType } from '../events/inventory-event.entity';
import { ComponentEntity } from './component.entity';
import { diffInventory } from './inventory-diff';

export interface ScanResult {
  deviceId: number;
  added: number;
  removed: number;
  changed: number;
  unchanged: number;
  scannedAt: Date;
}

const describe = (c: { type: string; vendor: string; model: string }) =>
  [c.type, c.vendor, c.model].filter(Boolean).join(' ');

@Injectable()
export class ComponentsService {
  private readonly logger = new Logger(ComponentsService.name);

  constructor(
    @InjectRepository(ComponentEntity) private readonly repo: Repository<ComponentEntity>,
    private readonly collector: CollectorService,
    private readonly devices: DevicesService,
    private readonly events: EventsService,
  ) {}

  async findByDevice(deviceId: number, type?: string, includeInactive = false): Promise<ComponentEntity[]> {
    await this.devices.findOne(deviceId);
    const where: Record<string, unknown> = { deviceId };
    if (type) where.type = type;
    if (!includeInactive) where.isActive = true;
    return this.repo.find({ where, order: { type: 'ASC', id: 'ASC' } });
  }

  async findOne(id: number): Promise<ComponentEntity> {
    const component = await this.repo.findOne({ where: { id } });
    if (!component) throw new NotFoundException(`Компонент с id=${id} не найден`);
    return component;
  }

  async scanDevice(deviceId: number): Promise<ScanResult> {
    const device = await this.devices.findOne(deviceId);
    if (!device.isLocal) {
      throw new BadRequestException('Сканирование доступно только для локального устройства. Для удаленных нужен агент.');
    }

    const collected = await this.collector.collectComponents();
    const stored = await this.repo.find({ where: { deviceId } });
    const diff = diffInventory(stored, collected);
    const now = new Date();

    for (const item of diff.added) {
      let entity = stored.find((s) => s.fingerprint === item.fingerprint && !s.isActive);
      if (entity) {
        Object.assign(entity, { isActive: true, specs: item.specs, lastSeenAt: now });
      } else {
        entity = this.repo.create({
          deviceId,
          type: item.type,
          vendor: item.vendor,
          model: item.model,
          serial: item.serial,
          fingerprint: item.fingerprint,
          specs: item.specs,
          firstSeenAt: now,
          lastSeenAt: now,
          isActive: true,
        });
      }
      entity = await this.repo.save(entity);
      await this.events.record([
        { deviceId, componentId: entity.id, type: EventType.ADDED, componentType: item.type, summary: `Добавлен компонент: ${describe(item)}`, details: { specs: item.specs }, timestamp: now },
      ]);
    }

    for (const { stored: s, collected: item, changes } of diff.changed) {
      await this.repo.update(s.id, { specs: item.specs, lastSeenAt: now });
      await this.events.record([
        { deviceId, componentId: s.id, type: EventType.CHANGED, componentType: s.type, summary: `Изменены параметры: ${describe(s)}`, details: { changes }, timestamp: now },
      ]);
    }

    for (const s of diff.removed) {
      await this.repo.update(s.id, { isActive: false });
      await this.events.record([
        { deviceId, componentId: s.id, type: EventType.REMOVED, componentType: s.type, summary: `Компонент не обнаружен: ${describe(s)}`, details: null, timestamp: now },
      ]);
    }

    if (diff.unchanged.length) {
      await this.repo.update(diff.unchanged.map((u) => u.stored.id), { lastSeenAt: now });
    }
    await this.devices.touch(deviceId);

    const result: ScanResult = {
      deviceId,
      added: diff.added.length,
      removed: diff.removed.length,
      changed: diff.changed.length,
      unchanged: diff.unchanged.length,
      scannedAt: now,
    };
    this.logger.log(`Сканирование устройства #${deviceId}: +${result.added} -${result.removed} ~${result.changed} =${result.unchanged}`);
    return result;
  }

  findAllActive(): Promise<ComponentEntity[]> {
    return this.repo.find({ where: { isActive: true }, order: { deviceId: 'ASC', type: 'ASC' } });
  }
}
