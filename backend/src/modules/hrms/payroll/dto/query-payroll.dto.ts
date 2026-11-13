import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, IsUUID } from 'class-validator';
import { PaginationQueryDto } from '@/core/common/dto';

export class QueryPayrollRunDto extends PaginationQueryDto {
  @ApiPropertyOptional({ example: 2026 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  year?: number;

  @ApiPropertyOptional({ description: 'Status (DRAFT, PROCESSING, APPROVED, PAID)' })
  @IsOptional()
  @IsString()
  status?: string;
}

export class QueryPayslipDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Payroll Run UUID' })
  @IsOptional()
  @IsUUID()
  payrollRunId?: string;

  @ApiPropertyOptional({ description: 'Employee UUID' })
  @IsOptional()
  @IsUUID()
  employeeId?: string;

  @ApiPropertyOptional({ example: 11 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  month?: number;

  @ApiPropertyOptional({ example: 2026 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  year?: number;
}
