import { Body, Controller, Get, Param, ParseIntPipe, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiKeyGuard } from '../../common/guards/api-key.guard';
import { CreateMetricDto, MetricsQueryDto } from './dto/metrics.dto';
import { MetricsService } from './metrics.service';

@ApiTags('Метрики')
@UseGuards(ApiKeyGuard)
@Controller('devices/:id/metrics')
export class MetricsController {
  constructor(private readonly metrics: MetricsService) {}

  @Get()
  @ApiOperation({ summary: 'История метрик для графиков' })
  history(@Param('id', ParseIntPipe) id: number, @Query() query: MetricsQueryDto) {
    return this.metrics.history(id, query);
  }

  @Get('latest')
  @ApiOperation({ summary: 'Последний замер' })
  latest(@Param('id', ParseIntPipe) id: number) {
    return this.metrics.latest(id);
  }

  @Post()
  @ApiOperation({ summary: 'Принять метрики от агента' })
  create(@Param('id', ParseIntPipe) id: number, @Body() dto: CreateMetricDto) {
    return this.metrics.create(id, dto);
  }
}
