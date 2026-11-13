import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreatePayrollRunDto {
  @ApiProperty({ example: 11, description: 'Month number (1-12)' })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  month!: number;

  @ApiProperty({ example: 2026, description: 'Payroll Year' })
  @Type(() => Number)
  @IsInt()
  @Min(2020)
  year!: number;

  @ApiPropertyOptional({ example: 'Regular monthly salary processing' })
  @IsOptional()
  @IsString()
  notes?: string;
}
