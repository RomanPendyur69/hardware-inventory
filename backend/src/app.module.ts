import { mkdirSync } from 'fs';
import { dirname, resolve } from 'path';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import configuration from './config/configuration';
import { CollectorModule } from './modules/collector/collector.module';
import { ComponentsModule } from './modules/components/components.module';
import { DevicesModule } from './modules/devices/devices.module';
import { EventsModule } from './modules/events/events.module';
import { HealthModule } from './modules/health/health.module';
import { MetricsModule } from './modules/metrics/metrics.module';
import { ReportsModule } from './modules/reports/reports.module';
import { SchedulerModule } from './modules/scheduler/scheduler.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    ScheduleModule.forRoot(),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const location = resolve(config.get<string>('app.dbPath')!);
        mkdirSync(dirname(location), { recursive: true });
        return {
          type: 'sqljs' as const,
          location,
          autoSave: true,
          autoLoadEntities: true,
          synchronize: true,
        };
      },
    }),
    CollectorModule,
    DevicesModule,
    ComponentsModule,
    MetricsModule,
    EventsModule,
    ReportsModule,
    HealthModule,
    SchedulerModule,
  ],
})
export class AppModule {}
