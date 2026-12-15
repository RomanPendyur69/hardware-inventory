import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, LessThan, MoreThanOrEqual, LessThanOrEqual, Repository } from 'typeorm';
import { CollectorService } from '../collector/collector.service';
import { DevicesService } from '../devices/devices.service';
import { CreateMetricDto, MetricsQueryDto } from './dto/metrics.dto';
import { MetricSample } from './metric-sample.entity';

@Injectable()
export class MetricsService {
  private readonly logger = new Logger(MetricsService.name);

  constructor(
    @InjectRepository(MetricSample) private readonly repo: Repository<MetricSample>,
    private readonly collector: CollectorService,
    private readonly devices: DevicesService,
  ) {}

  async sampleLocal(deviceId: number): Promise<MetricSample> {
    const data = await this.collector.collectMetrics();
    const sample = await this.repo.save(this.repo.create({ ...data, deviceId, timestamp: new Date() }));
    await this.devices.touch(deviceId);
    return sample;
  }

  async create(deviceId: number, dto: CreateMetricDto): Promise<MetricSample> {
    await this.devices.findOne(deviceId);
    const sample = await this.repo.save(this.repo.create({ ...dto, cpuTemp: dto.cpuTemp ?? null, deviceId, timestamp: new Date() }));
    await this.devices.touch(deviceId);
    return sample;
  }

  async history(deviceId: number, query: MetricsQueryDto): Promise<MetricSample[]> {
    await this.devices.findOne(deviceId);
    let timestamp;
    if (query.from && query.to) timestamp = Between(new Date(query.from), new Date(query.to));
    else if (query.from) timestamp = MoreThanOrEqual(new Date(query.from));
    else if (query.to) timestamp = LessThanOrEqual(new Date(query.to));

    const rows = await this.repo.find({
      where: timestamp ? { deviceId, timestamp } : { deviceId },
      order: { timestamp: 'DESC' },
      take: query.limit,
    });
    return rows.reverse();
  }

  async latest(deviceId: number): Promise<MetricSample | null> {
    await this.devices.findOne(deviceId);
    return this.repo.findOne({ where: { deviceId }, order: { timestamp: 'DESC' } });
  }

  async purgeOlderThan(days: number): Promise<number> {
    const border = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const result = await this.repo.delete({ timestamp: LessThan(border) });
    this.logger.log(`Удалено устаревших замеров: ${result.affected ?? 0}`);
    return result.affected ?? 0;
  }
}
