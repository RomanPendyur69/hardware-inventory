import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateDeviceDto {
  @ApiProperty({ example: 'office-pc-01' })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  hostname!: string;

  @ApiPropertyOptional({ example: 'Windows 11 Pro' })
  @IsOptional()
  @IsString()
  os?: string;

  @ApiPropertyOptional({ example: 'win32' })
  @IsOptional()
  @IsString()
  platform?: string;

  @ApiPropertyOptional({ example: 'x64' })
  @IsOptional()
  @IsString()
  arch?: string;

  @ApiPropertyOptional({ example: '192.168.1.15' })
  @IsOptional()
  @IsString()
  ip?: string;
}

export class UpdateDeviceDto extends PartialType(CreateDeviceDto) {}
