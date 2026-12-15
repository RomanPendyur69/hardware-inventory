import { Controller, Get, Param, ParseEnumPipe, ParseIntPipe, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { DevicesService } from '../devices/devices.service';
import { EventsService } from './events.service';
import { EventType } from './inventory-event.entity';

@ApiTags('События')
@Controller()
export class EventsController {
  constructor(
    private readonly events: EventsService,
    private readonly devices: DevicesService,
  ) {}

  @Get('events')
  @ApiOperation({ summary: 'Общий журнал изменений оборудования' })
  @ApiQuery({ name: 'type', enum: EventType, required: false })
  findAll(@Query() query: PaginationDto, @Query('type', new ParseEnumPipe(EventType, { optional: true })) type?: EventType) {
    return this.events.findAll(query, { type });
  }

  @Get('devices/:id/events')
  @ApiOperation({ summary: 'Журнал изменений оборудования устройства' })
  async findByDevice(@Param('id', ParseIntPipe) id: number, @Query() query: PaginationDto) {
    await this.devices.findOne(id);
    return this.events.findAll(query, { deviceId: id });
  }
}
