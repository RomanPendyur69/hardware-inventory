import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, SchedulerRegistry } from '@nestjs/schedule';
import { CollectorService } from '../collector/collector.service';
import { ComponentsService } from '../components/components.service';
import { DevicesService } from '../devices/devices.service';
import { MetricsService } from '../metrics/metrics.service';

@Injectable()
export class SchedulerService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SchedulerService.name);
  private localDeviceId: number | null = null;
  private busy = { metrics: false, scan: false };

  constructor(
    private readonly config: ConfigService,
    private readonly registry: SchedulerRegistry,
    private readonly collector: CollectorService,
    private readonly devices: DevicesService,
    private readonly components: ComponentsService,
    private readonly metrics: MetricsService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.registerLocalDevice();
    await this.runScan();
    await this.runMetrics();

    const metricsSec = this.config.get<number>('app.metricsIntervalSec')!;
    const scanMin = this.config.get<number>('app.scanIntervalMin')!;
    this.registry.addInterval('metrics', setInterval(() => void this.runMetrics(), metricsSec * 1000));
    this.registry.addInterval('scan', setInterval(() => void this.runScan(), scanMin * 60 * 1000));
    this.logger.log(`Сбор метрик каждые ${metricsSec} с, сканирование оборудования каждые ${scanMin} мин`);
  }

  @Cron('0 3 * * *')
  async cleanup(): Promise<void> {
    await this.metrics.purgeOlderThan(this.config.get<number>('app.metricsRetentionDays')!);
  }

  private async registerLocalDevice(): Promise<void> {
    try {
      const host = await this.collector.collectHost();
      const device = await this.devices.ensureLocalDevice(host);
      this.localDeviceId = device.id;
      this.logger.log(`Локальное устройство: ${device.hostname} (id=${device.id})`);
    } catch (error) {
      this.logger.error(`Не удалось зарегистрировать локальное устройство: ${error}`);
    }
  }

  private async runScan(): Promise<void> {
    if (this.localDeviceId === null || this.busy.scan) return;
    this.busy.scan = true;
    try {
      await this.components.scanDevice(this.localDeviceId);
    } catch (error) {
      this.logger.error(`Ошибка сканирования: ${error}`);
    } finally {
      this.busy.scan = false;
    }
  }

  private async runMetrics(): Promise<void> {
    if (this.localDeviceId === null || this.busy.metrics) return;
    this.busy.metrics = true;
    try {
      await this.metrics.sampleLocal(this.localDeviceId);
    } catch (error) {
      this.logger.error(`Ошибка сбора метрик: ${error}`);
    } finally {
      this.busy.metrics = false;
    }
  }
}
