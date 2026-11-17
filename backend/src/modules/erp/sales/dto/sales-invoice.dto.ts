import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';

export class CreateSalesInvoiceItemDto {
  @ApiProperty({ description: 'Product UUID' })
  @IsNotEmpty()
  @IsUUID()
  productId!: string;

  @ApiPropertyOptional({ example: 'Wireless Mechanical Keyboard' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 5 })
  @Type(() => Number)
  @IsNumber()
  @Min(0.0001)
  quantity!: number;

  @ApiProperty({ example: 4500 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  unitPrice!: number;

  @ApiPropertyOptional({ example: 0, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  discount?: number = 0;

  @ApiPropertyOptional({
    example: 0.18,
    default: 0,
    description: 'GST rate decimal (e.g. 0.18 for 18%)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  taxRate?: number = 0;
}

export class CreateSalesInvoiceDto {
  @ApiProperty({ example: 'INV-2026-0001' })
  @IsNotEmpty()
  @IsString()
  invoiceNumber!: string;

  @ApiPropertyOptional({ description: 'Linked Sales Order UUID' })
  @IsOptional()
  @IsUUID()
  orderId?: string;

  @ApiProperty({ description: 'Customer Party UUID' })
  @IsNotEmpty()
  @IsUUID()
  partyId!: string;

  @ApiProperty({ example: '2026-11-20T10:00:00.000Z' })
  @IsNotEmpty()
  @IsDateString()
  invoiceDate!: string;

  @ApiProperty({ example: '2026-12-05T10:00:00.000Z' })
  @IsNotEmpty()
  @IsDateString()
  dueDate!: string;

  @ApiPropertyOptional({ default: 'INR' })
  @IsOptional()
  @IsString()
  currency?: string = 'INR';

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  billingAddress?: Record<string, unknown>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  shippingAddress?: Record<string, unknown>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ description: 'GST Portal 64-character Invoice Reference Number (IRN)' })
  @IsOptional()
  @IsString()
  irn?: string;

  @ApiPropertyOptional({ description: 'E-Invoice Acknowledgement Number' })
  @IsOptional()
  @IsString()
  ackNo?: string;

  @ApiPropertyOptional({ description: 'E-Invoice Acknowledgement Date' })
  @IsOptional()
  @IsDateString()
  ackDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  customFields?: Record<string, unknown>;

  @ApiProperty({ type: [CreateSalesInvoiceItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateSalesInvoiceItemDto)
  items!: CreateSalesInvoiceItemDto[];
}
