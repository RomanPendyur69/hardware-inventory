import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { Page, PaginationDto, toPage } from '../../common/dto/pagination.dto';
import { EventType, InventoryEvent } from './inventory-event.entity';

@Injectable()
export class EventsService {
  constructor(@InjectRepository(InventoryEvent) private readonly repo: Repository<InventoryEvent>) {}

  record(events: Partial<InventoryEvent>[]): Promise<InventoryEvent[]> {
    return this.repo.save(events.map((e) => this.repo.create({ ...e, timestamp: e.timestamp ?? new Date() })));
  }

  async findAll(query: PaginationDto, filter: { deviceId?: number; type?: EventType } = {}): Promise<Page<InventoryEvent>> {
    const where: FindOptionsWhere<InventoryEvent> = {};
    if (filter.deviceId) where.deviceId = filter.deviceId;
    if (filter.type) where.type = filter.type;
    const [items, total] = await this.repo.findAndCount({
      where,
      order: { timestamp: 'DESC', id: 'DESC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });
    return toPage(items, total, query.page, query.limit);
  }
}
