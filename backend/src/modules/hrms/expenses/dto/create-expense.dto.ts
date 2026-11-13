import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateExpenseCategoryDto {
  @ApiProperty({ example: 'Travel & Conveyance' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: 'EXP-TRV' })
  @IsString()
  @IsNotEmpty()
  code!: string;

  @ApiPropertyOptional({ example: 'Travel, flights, trains, cabs for client visits' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({
    example: 25000,
    description: 'Maximum claim limit per occurrence if capped',
  })
  @IsNumber()
  @Min(0)
  @IsOptional()
  maxLimit?: number;
}

export class CreateExpenseClaimDto {
  @ApiProperty({ example: 'CLM-2026-0001' })
  @IsString()
  @IsNotEmpty()
  claimNumber!: string;

  @ApiProperty({ example: 'emp-uuid', description: 'Employee ID' })
  @IsString()
  @IsNotEmpty()
  employeeId!: string;

  @ApiProperty({ example: 'cat-uuid', description: 'Expense Category ID' })
  @IsString()
  @IsNotEmpty()
  categoryId!: string;

  @ApiProperty({ example: 1850, description: 'Amount in INR' })
  @IsNumber()
  @Min(1)
  amount!: number;

  @ApiProperty({ example: '2026-04-10' })
  @IsDateString()
  claimDate!: string;

  @ApiPropertyOptional({ example: 'https://storage.bizcore.io/receipts/cab-uber-001.pdf' })
  @IsString()
  @IsOptional()
  receiptUrl?: string;

  @ApiPropertyOptional({ example: 'Uber ride from client HQ to airport' })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class RejectExpenseClaimDto {
  @ApiProperty({ example: 'Receipt is blurry and does not show the date or amount' })
  @IsString()
  @IsNotEmpty()
  rejectionReason!: string;
}
