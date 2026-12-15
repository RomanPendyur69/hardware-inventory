import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DevicesModule } from '../devices/devices.module';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
import { InventoryEvent } from './inventory-event.entity';

@Module({
  imports: [TypeOrmModule.forFeature([InventoryEvent]), DevicesModule],
  controllers: [EventsController],
  providers: [EventsService],
  exports: [EventsService],
})
export class EventsModule {}
