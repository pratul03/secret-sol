import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CreateExitDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsString()
  @IsNotEmpty()
  employeeId!: string;

  @ApiProperty({ description: 'Last working day (YYYY-MM-DD)', example: '2026-03-31' })
  @IsString()
  @IsNotEmpty()
  lastWorkingDay!: string;

  @ApiProperty({ description: 'Reason for separation', example: 'Career Growth / Higher Studies' })
  @IsString()
  @IsNotEmpty()
  reason!: string;

  @ApiPropertyOptional({ description: 'Handover / exit notes' })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateClearanceDto {
  @ApiPropertyOptional({ description: 'IT clearance state' })
  @IsBoolean()
  @IsOptional()
  itClearance?: boolean;

  @ApiPropertyOptional({ description: 'Finance & Accounts clearance state' })
  @IsBoolean()
  @IsOptional()
  financeClearance?: boolean;

  @ApiPropertyOptional({ description: 'Reporting Manager clearance state' })
  @IsBoolean()
  @IsOptional()
  managerClearance?: boolean;

  @ApiPropertyOptional({ description: 'HR department sign-off state' })
  @IsBoolean()
  @IsOptional()
  hrClearance?: boolean;

  @ApiPropertyOptional({ description: 'Clearance notes' })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class QueryExitDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 20;
}
