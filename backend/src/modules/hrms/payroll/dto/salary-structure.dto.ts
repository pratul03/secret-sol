import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export class CreateSalaryStructureDto {
  @ApiProperty({ example: 'Standard Engineering Band A' })
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiPropertyOptional({ example: 'CTC 12 LPA structure with PF and Gratuity' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 1200000, description: 'Annual Cost to Company (CTC)' })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  ctc!: number;

  @ApiProperty({ example: 50000, description: 'Monthly Basic Salary' })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  basic!: number;

  @ApiProperty({ example: 25000, description: 'Monthly House Rent Allowance (HRA)' })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  hra!: number;

  @ApiPropertyOptional({ example: 20000, default: 0, description: 'Monthly Special Allowance' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  specialAllowance?: number = 0;

  @ApiPropertyOptional({
    example: 1800,
    default: 0,
    description: 'Employer PF monthly contribution',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  employerPf?: number = 0;

  @ApiPropertyOptional({ example: 0, default: 0, description: 'Employer ESI monthly contribution' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  employerEsi?: number = 0;
}

export class AssignSalaryStructureDto {
  @ApiProperty({ description: 'Employee UUID' })
  @IsNotEmpty()
  @IsUUID()
  employeeId!: string;

  @ApiProperty({ description: 'Salary Structure UUID' })
  @IsNotEmpty()
  @IsUUID()
  salaryStructureId!: string;

  @ApiProperty({ example: '2026-01-01' })
  @IsNotEmpty()
  @IsDateString()
  effectiveFrom!: string;

  @ApiPropertyOptional({ example: '2026-12-31' })
  @IsOptional()
  @IsDateString()
  effectiveTo?: string;
}

export class UpdatePayrollGlobalConfigDto {
  @ApiPropertyOptional({ example: 50, description: 'Basic salary percentage of CTC' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  basicPct?: number;

  @ApiPropertyOptional({ example: 50, description: 'HRA percentage of Basic' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  hraPct?: number;

  @ApiPropertyOptional({ example: 12, description: 'PF percentage' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  pfPct?: number;

  @ApiPropertyOptional({ example: 1800, description: 'PF monthly ceiling cap' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  pfCap?: number;

  @ApiPropertyOptional({ example: 0.75, description: 'ESI percentage' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  esiPct?: number;

  @ApiPropertyOptional({ example: 21000, description: 'ESI gross salary eligibility threshold' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  esiThreshold?: number;

  @ApiPropertyOptional({ example: 200, description: 'Professional tax per month' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  professionalTax?: number;

  @ApiPropertyOptional({ description: 'Custom allowances array' })
  @IsOptional()
  customAllowances?: any[];

  @ApiPropertyOptional({ description: 'Custom deductions array' })
  @IsOptional()
  customDeductions?: any[];
}
