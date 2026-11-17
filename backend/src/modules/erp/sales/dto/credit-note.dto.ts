import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDateString, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateCreditNoteDto {
  @ApiProperty({ example: 'CN-2026-0001' })
  @IsString()
  @IsNotEmpty()
  noteNumber!: string;

  @ApiProperty({ example: 'inv-uuid', description: 'Sales Invoice ID' })
  @IsString()
  @IsNotEmpty()
  invoiceId!: string;

  @ApiProperty({ example: 'party-uuid', description: 'Customer Party ID' })
  @IsString()
  @IsNotEmpty()
  partyId!: string;

  @ApiProperty({ example: '2026-04-10' })
  @IsDateString()
  date!: string;

  @ApiProperty({ example: 5000, description: 'Credited amount' })
  @IsNumber()
  @Min(0.01)
  amount!: number;

  @ApiProperty({ example: 'Damaged goods returned by customer' })
  @IsString()
  @IsNotEmpty()
  reason!: string;

  @ApiPropertyOptional({ example: 'Credited against invoice balance' })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class QueryCreditNoteDto {
  @ApiPropertyOptional({ example: 'inv-uuid' })
  @IsString()
  @IsOptional()
  invoiceId?: string;

  @ApiPropertyOptional({ example: 'party-uuid' })
  @IsString()
  @IsOptional()
  partyId?: string;

  @ApiPropertyOptional({ default: 1 })
  @Type(() => Number)
  @IsOptional()
  page?: number = 1;

  @ApiPropertyOptional({ default: 20 })
  @Type(() => Number)
  @IsOptional()
  limit?: number = 20;
}
