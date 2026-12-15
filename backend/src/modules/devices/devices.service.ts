import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';
import { Page, PaginationDto, toPage } from '../../common/dto/pagination.dto';
import { Device } from './device.entity';
import { CreateDeviceDto, UpdateDeviceDto } from './dto/device.dto';

@Injectable()
export class DevicesService {
  constructor(@InjectRepository(Device) private readonly repo: Repository<Device>) {}

  async findAll(query: PaginationDto): Promise<Page<Device>> {
    const where = query.search ? [{ hostname: Like(`%${query.search}%`) }, { os: Like(`%${query.search}%`) }] : {};
    const [items, total] = await this.repo.findAndCount({
      where,
      order: { id: 'ASC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });
    return toPage(items, total, query.page, query.limit);
  }

  findAllRaw(): Promise<Device[]> {
    return this.repo.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number): Promise<Device> {
    const device = await this.repo.findOne({ where: { id } });
    if (!device) throw new NotFoundException(`Устройство с id=${id} не найдено`);
    return device;
  }

  async create(dto: CreateDeviceDto): Promise<Device> {
    if (await this.repo.findOne({ where: { hostname: dto.hostname } })) {
      throw new ConflictException(`Устройство ${dto.hostname} уже зарегистрировано`);
    }
    const now = new Date();
    const device = this.repo.create({
      os: null,
      platform: null,
      arch: null,
      ip: null,
      ...dto,
      isLocal: false,
      registeredAt: now,
      lastSeenAt: now,
    });
    return this.repo.save(device);
  }

  async update(id: number, dto: UpdateDeviceDto): Promise<Device> {
    const device = await this.findOne(id);
    Object.assign(device, dto);
    return this.repo.save(device);
  }

  async remove(id: number): Promise<void> {
    const device = await this.findOne(id);
    await this.repo.remove(device);
  }

  async ensureLocalDevice(info: { hostname: string; os: string; platform: string; arch: string; ip: string }): Promise<Device> {
    let device = await this.repo.findOne({ where: { isLocal: true } });
    const now = new Date();
    if (!device) {
      device = this.repo.create({ ...info, isLocal: true, registeredAt: now, lastSeenAt: now });
    } else {
      Object.assign(device, info, { lastSeenAt: now });
    }
    return this.repo.save(device);
  }

  async touch(id: number): Promise<void> {
    await this.repo.update(id, { lastSeenAt: new Date() });
  }
}
