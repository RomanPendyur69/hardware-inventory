import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsDateString, IsInt, IsNumber, IsOptional, Max, Min } from 'class-validator';

export class CreateMetricDto {
  @ApiProperty({ example: 23.5, description: 'Загрузка процессора, %' })
  @IsNumber()
  @Min(0)
  @Max(100)
  cpuLoad!: number;

  @ApiPropertyOptional({ example: 54, description: 'Температура процессора, °C' })
  @IsOptional()
  @IsNumber()
  cpuTemp?: number | null;

  @ApiProperty({ description: 'Занято памяти, байт' })
  @IsNumber()
  @Min(0)
  memUsed!: number;

  @ApiProperty({ description: 'Всего памяти, байт' })
  @IsNumber()
  @Min(0)
  memTotal!: number;

  @ApiProperty({ description: 'Состояние дисков', type: 'array', items: { type: 'object' } })
  @IsArray()
  disks!: { mount: string; fs: string; size: number; used: number; usePercent: number }[];

  @ApiProperty({ description: 'Скорость приема, байт/с' })
  @IsNumber()
  @Min(0)
  netRx!: number;

  @ApiProperty({ description: 'Скорость передачи, байт/с' })
  @IsNumber()
  @Min(0)
  netTx!: number;
}

export class MetricsQueryDto {
  @ApiPropertyOptional({ example: '2026-12-15T00:00:00Z' })
  @IsOptional()
  @IsDateString()
  from?: string;

  @ApiPropertyOptional({ example: '2026-12-15T23:59:59Z' })
  @IsOptional()
  @IsDateString()
  to?: string;

  @ApiPropertyOptional({ default: 120, description: 'Максимум точек (1-1000)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(1000)
  limit: number = 120;
}
