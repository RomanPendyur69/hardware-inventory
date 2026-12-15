import { Controller, Get, Query, Res, StreamableFile } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { ReportsService } from './reports.service';

@ApiTags('Отчеты')
@Controller('reports')
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Get('inventory')
  @ApiOperation({ summary: 'Выгрузка инвентаризации (CSV или JSON)' })
  @ApiQuery({ name: 'format', enum: ['csv', 'json'], required: false })
  async inventory(@Query('format') format: string | undefined, @Res({ passthrough: true }) res: Response) {
    const rows = await this.reports.inventoryRows();
    if (format === 'csv') {
      res.set({
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="inventory.csv"',
      });
      return new StreamableFile(Buffer.from(this.reports.toCsv(rows), 'utf-8'));
    }
    return rows;
  }
}
