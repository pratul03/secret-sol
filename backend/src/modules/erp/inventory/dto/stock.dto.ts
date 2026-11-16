import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';

export class StockAdjustmentDto {
  @ApiProperty({ description: 'Warehouse UUID' })
  @IsNotEmpty()
  @IsUUID()
  warehouseId!: string;

  @ApiProperty({ description: 'Product UUID' })
  @IsNotEmpty()
  @IsUUID()
  productId!: string;

  @ApiProperty({ description: 'New counted physical stock quantity', example: 100 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  newQuantity!: number;

  @ApiPropertyOptional({ example: 'Annual physical stock audit variance' })
  @IsOptional()
  @IsString()
  reason?: string;
}

export class StockTransferDto {
  @ApiProperty({ description: 'Source warehouse UUID' })
  @IsNotEmpty()
  @IsUUID()
  fromWarehouseId!: string;

  @ApiProperty({ description: 'Destination warehouse UUID' })
  @IsNotEmpty()
  @IsUUID()
  toWarehouseId!: string;

  @ApiProperty({ description: 'Product UUID' })
  @IsNotEmpty()
  @IsUUID()
  productId!: string;

  @ApiProperty({ description: 'Quantity to transfer', example: 25 })
  @Type(() => Number)
  @IsNumber()
  @Min(0.0001)
  quantity!: number;

  @ApiPropertyOptional({ example: 'Stock rebalance between branches' })
  @IsOptional()
  @IsString()
  notes?: string;
}
