import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export class CheckInDto {
  @ApiProperty({ description: 'Employee UUID' })
  @IsNotEmpty()
  @IsUUID()
  employeeId!: string;

  @ApiPropertyOptional({ example: '2026-11-20T09:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  timestamp?: string;

  @ApiPropertyOptional({ enum: ['WEB', 'MOBILE', 'BIOMETRIC'], default: 'WEB' })
  @IsOptional()
  @IsIn(['WEB', 'MOBILE', 'BIOMETRIC'])
  source?: string = 'WEB';

  @ApiPropertyOptional({ example: 19.076, description: 'GPS Latitude' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  latitude?: number;

  @ApiPropertyOptional({ example: 72.8777, description: 'GPS Longitude' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  longitude?: number;

  @ApiPropertyOptional({ example: 'Punch in from headquarters' })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class CheckOutDto {
  @ApiProperty({ description: 'Employee UUID' })
  @IsNotEmpty()
  @IsUUID()
  employeeId!: string;

  @ApiPropertyOptional({ example: '2026-11-20T18:30:00.000Z' })
  @IsOptional()
  @IsDateString()
  timestamp?: string;

  @ApiPropertyOptional({ example: 'Workday completed' })
  @IsOptional()
  @IsString()
  notes?: string;
}
