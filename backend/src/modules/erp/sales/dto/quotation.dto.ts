import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

export class QuotationItemDto {
  @ApiProperty({ example: 'prod-uuid', description: 'Product ID' })
  @IsString()
  @IsNotEmpty()
  productId!: string;

  @ApiPropertyOptional({ example: 'Custom enterprise software license' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 2 })
  @IsNumber()
  @Min(0.0001)
  quantity!: number;

  @ApiProperty({ example: 50000 })
  @IsNumber()
  @Min(0)
  unitPrice!: number;

  @ApiPropertyOptional({ example: 0, default: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  discount?: number = 0;

  @ApiPropertyOptional({ example: 0.18, default: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  taxRate?: number = 0;
}

export class CreateQuotationDto {
  @ApiProperty({ example: 'QT-2026-0001', description: 'Unique quote number' })
  @IsString()
  @IsNotEmpty()
  quoteNumber!: string;

  @ApiProperty({ example: 'party-uuid', description: 'Party / Customer ID' })
  @IsString()
  @IsNotEmpty()
  partyId!: string;

  @ApiPropertyOptional({
    example: 'deal-uuid',
    description: 'CRM Deal ID if converted from lead/deal',
  })
  @IsString()
  @IsOptional()
  dealId?: string;

  @ApiProperty({ example: '2026-04-01' })
  @IsDateString()
  quoteDate!: string;

  @ApiProperty({ example: '2026-04-30' })
  @IsDateString()
  validUntil!: string;

  @ApiPropertyOptional({ example: 'INR', default: 'INR' })
  @IsString()
  @IsOptional()
  currency?: string = 'INR';

  @ApiPropertyOptional({ example: '50% advance, balance upon delivery' })
  @IsString()
  @IsOptional()
  terms?: string;

  @ApiPropertyOptional({ example: 'Special early-bird discount included' })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiPropertyOptional({ example: {} })
  @IsOptional()
  customFields?: Record<string, unknown>;

  @ApiProperty({ type: [QuotationItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => QuotationItemDto)
  items!: QuotationItemDto[];
}

export class QueryQuotationDto {
  @ApiPropertyOptional({ example: 'DRAFT' })
  @IsString()
  @IsOptional()
  status?: string;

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
