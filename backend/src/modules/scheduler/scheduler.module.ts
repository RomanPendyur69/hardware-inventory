import { Module } from '@nestjs/common';
import { CollectorModule } from '../collector/collector.module';
import { ComponentsModule } from '../components/components.module';
import { DevicesModule } from '../devices/devices.module';
import { MetricsModule } from '../metrics/metrics.module';
import { SchedulerService } from './scheduler.service';

@Module({
  imports: [CollectorModule, DevicesModule, ComponentsModule, MetricsModule],
  providers: [SchedulerService],
})
export class SchedulerModule {}
