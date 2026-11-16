import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDateString, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateDebitNoteDto {
  @ApiProperty({ example: 'DN-PUR-2026-0001' })
  @IsString()
  @IsNotEmpty()
  noteNumber!: string;

  @ApiProperty({ example: 'bill-uuid', description: 'Vendor Bill ID' })
  @IsString()
  @IsNotEmpty()
  billId!: string;

  @ApiProperty({ example: 'party-uuid', description: 'Vendor Party ID' })
  @IsString()
  @IsNotEmpty()
  partyId!: string;

  @ApiProperty({ example: '2026-04-12' })
  @IsDateString()
  date!: string;

  @ApiProperty({ example: 3500, description: 'Debited amount' })
  @IsNumber()
  @Min(0.01)
  amount!: number;

  @ApiProperty({ example: 'Rejection of substandard raw materials returned to vendor' })
  @IsString()
  @IsNotEmpty()
  reason!: string;

  @ApiPropertyOptional({ example: 'Adjusted against outstanding vendor bill' })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class QueryDebitNoteDto {
  @ApiPropertyOptional({ example: 'bill-uuid' })
  @IsString()
  @IsOptional()
  billId?: string;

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
