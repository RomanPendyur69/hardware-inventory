import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { ApiKeyGuard } from '../../common/guards/api-key.guard';
import { CreateDeviceDto, UpdateDeviceDto } from './dto/device.dto';
import { DevicesService } from './devices.service';

@ApiTags('Устройства')
@UseGuards(ApiKeyGuard)
@Controller('devices')
export class DevicesController {
  constructor(private readonly devices: DevicesService) {}

  @Get()
  @ApiOperation({ summary: 'Список устройств (пагинация и поиск)' })
  findAll(@Query() query: PaginationDto) {
    return this.devices.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить устройство по id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.devices.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Зарегистрировать устройство' })
  create(@Body() dto: CreateDeviceDto) {
    return this.devices.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Изменить данные устройства' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateDeviceDto) {
    return this.devices.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Удалить устройство' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.devices.remove(id);
  }
}
