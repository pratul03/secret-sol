import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ example: 'Wireless Mechanical Keyboard' })
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiProperty({ example: 'KB-WM-001' })
  @IsNotEmpty()
  @IsString()
  sku!: string;

  @ApiPropertyOptional({ example: '8901234567890' })
  @IsOptional()
  @IsString()
  barcode?: string;

  @ApiPropertyOptional({ example: '75% layout, Bluetooth & 2.4GHz' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Category UUID' })
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiProperty({ description: 'Unit of measurement UUID' })
  @IsNotEmpty()
  @IsUUID()
  uomId!: string;

  @ApiPropertyOptional({ description: 'Tax Rate UUID (GST slab)' })
  @IsOptional()
  @IsUUID()
  taxRateId?: string;

  @ApiPropertyOptional({ example: '84716040', description: 'HSN or SAC Code' })
  @IsOptional()
  @IsString()
  hsnCode?: string;

  @ApiPropertyOptional({ example: 2500, default: 0, description: 'Purchase / standard cost price' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  costPrice?: number = 0;

  @ApiPropertyOptional({ example: 4500, default: 0, description: 'Default selling price' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  sellingPrice?: number = 0;

  @ApiPropertyOptional({ default: true, description: 'Whether item tracks inventory quantities' })
  @IsOptional()
  @IsBoolean()
  isStocked?: boolean = true;

  @ApiPropertyOptional({ example: 10, default: 0, description: 'Low stock reorder threshold' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  reorderLevel?: number = 0;

  @ApiPropertyOptional({
    example: 50,
    default: 0,
    description: 'Default quantity to purchase upon reorder',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  reorderQuantity?: number = 0;

  @ApiPropertyOptional({ description: 'Custom metadata/specifications' })
  @IsOptional()
  @IsObject()
  customFields?: Record<string, unknown>;
}

export class UpdateProductDto extends PartialType(CreateProductDto) {
  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
