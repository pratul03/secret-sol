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

export class CreateVendorBillItemDto {
  @ApiProperty({ description: 'Product UUID' })
  @IsNotEmpty()
  @IsUUID()
  productId!: string;

  @ApiPropertyOptional({ example: 'Bulk electronic components' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 100 })
  @Type(() => Number)
  @IsNumber()
  @Min(0.0001)
  quantity!: number;

  @ApiProperty({ example: 1250 })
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

export class CreateVendorBillDto {
  @ApiProperty({ example: 'BILL-2026-0001' })
  @IsNotEmpty()
  @IsString()
  billNumber!: string;

  @ApiPropertyOptional({ description: 'Linked Purchase Order UUID' })
  @IsOptional()
  @IsUUID()
  purchaseOrderId?: string;

  @ApiProperty({ description: 'Vendor Party UUID' })
  @IsNotEmpty()
  @IsUUID()
  partyId!: string;

  @ApiProperty({ example: '2026-11-20T10:00:00.000Z' })
  @IsNotEmpty()
  @IsDateString()
  billDate!: string;

  @ApiProperty({ example: '2026-12-20T10:00:00.000Z' })
  @IsNotEmpty()
  @IsDateString()
  dueDate!: string;

  @ApiPropertyOptional({ example: 'INV-VENDOR-7788' })
  @IsOptional()
  @IsString()
  vendorInvoiceNumber?: string;

  @ApiPropertyOptional({ default: 'INR' })
  @IsOptional()
  @IsString()
  currency?: string = 'INR';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  customFields?: Record<string, unknown>;

  @ApiProperty({ type: [CreateVendorBillItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateVendorBillItemDto)
  items!: CreateVendorBillItemDto[];
}
