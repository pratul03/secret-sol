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
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';

export class CreateGoodsReceiptItemDto {
  @ApiProperty({ description: 'Product UUID' })
  @IsNotEmpty()
  @IsUUID()
  productId!: string;

  @ApiPropertyOptional({ example: 100, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  orderedQuantity?: number = 0;

  @ApiProperty({ example: 100, description: 'Total physical quantity arrived at gate' })
  @Type(() => Number)
  @IsNumber()
  @Min(0.0001)
  receivedQuantity!: number;

  @ApiProperty({ example: 98, description: 'Quantity passing quality inspection into stock' })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  acceptedQuantity!: number;

  @ApiPropertyOptional({ example: 2, default: 0, description: 'Quantity rejected or damaged' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  rejectedQuantity?: number = 0;

  @ApiPropertyOptional({ example: 1250, default: 0, description: 'Landed unit purchase cost' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  unitCost?: number = 0;
}

export class CreateGoodsReceiptDto {
  @ApiProperty({ example: 'GRN-2026-0001' })
  @IsNotEmpty()
  @IsString()
  grnNumber!: string;

  @ApiPropertyOptional({ description: 'Linked Purchase Order UUID' })
  @IsOptional()
  @IsUUID()
  purchaseOrderId?: string;

  @ApiProperty({ description: 'Warehouse UUID receiving goods' })
  @IsNotEmpty()
  @IsUUID()
  warehouseId!: string;

  @ApiProperty({ example: '2026-11-20T11:00:00.000Z' })
  @IsNotEmpty()
  @IsDateString()
  receivedDate!: string;

  @ApiPropertyOptional({ example: 'CH-987654' })
  @IsOptional()
  @IsString()
  vendorChallanNo?: string;

  @ApiPropertyOptional({ example: 'INV-VEN-4321' })
  @IsOptional()
  @IsString()
  vendorInvoiceNo?: string;

  @ApiPropertyOptional({ example: 'Inspection completed without issues' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ type: [CreateGoodsReceiptItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateGoodsReceiptItemDto)
  items!: CreateGoodsReceiptItemDto[];
}
