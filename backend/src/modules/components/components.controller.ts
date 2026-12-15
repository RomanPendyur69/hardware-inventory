import { Controller, Get, Param, ParseBoolPipe, ParseIntPipe, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ApiKeyGuard } from '../../common/guards/api-key.guard';
import { ComponentsService } from './components.service';

const TYPES = ['CPU', 'RAM', 'DISK', 'NETWORK', 'GPU', 'MOTHERBOARD'];

@ApiTags('Инвентарь')
@UseGuards(ApiKeyGuard)
@Controller()
export class ComponentsController {
  constructor(private readonly components: ComponentsService) {}

  @Get('devices/:id/components')
  @ApiOperation({ summary: 'Компоненты устройства' })
  @ApiQuery({ name: 'type', enum: TYPES, required: false })
  @ApiQuery({ name: 'includeInactive', type: Boolean, required: false, description: 'Показывать снятые компоненты' })
  findByDevice(
    @Param('id', ParseIntPipe) id: number,
    @Query('type') type?: string,
    @Query('includeInactive', new ParseBoolPipe({ optional: true })) includeInactive?: boolean,
  ) {
    return this.components.findByDevice(id, type ? type.toUpperCase() : undefined, includeInactive ?? false);
  }

  @Get('components/:id')
  @ApiOperation({ summary: 'Карточка компонента' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.components.findOne(id);
  }

  @Post('devices/:id/scan')
  @ApiOperation({ summary: 'Запустить сканирование оборудования вручную' })
  scan(@Param('id', ParseIntPipe) id: number) {
    return this.components.scanDevice(id);
  }
}
