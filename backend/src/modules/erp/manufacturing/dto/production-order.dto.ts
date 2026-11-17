import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDateString, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateProductionOrderDto {
  @ApiProperty({ example: 'WO-2026-0001' })
  @IsString()
  @IsNotEmpty()
  orderNumber!: string;

  @ApiPropertyOptional({ example: 'bom-uuid' })
  @IsString()
  @IsOptional()
  bomId?: string;

  @ApiProperty({ example: 'finished-good-uuid' })
  @IsString()
  @IsNotEmpty()
  productId!: string;

  @ApiProperty({ example: 'warehouse-uuid' })
  @IsString()
  @IsNotEmpty()
  warehouseId!: string;

  @ApiProperty({ example: 100, description: 'Target quantity to produce' })
  @IsNumber()
  @Min(1)
  targetQuantity!: number;

  @ApiPropertyOptional({ example: '2026-05-01' })
  @IsDateString()
  @IsOptional()
  startDate?: string;

  @ApiPropertyOptional({ example: 'High priority customer batch' })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class CompleteProductionOrderDto {
  @ApiProperty({ example: 98, description: 'Actual good finished units produced' })
  @IsNumber()
  @Min(0)
  actualQuantity!: number;

  @ApiPropertyOptional({ example: 2, default: 0, description: 'Damaged or scrap units' })
  @IsNumber()
  @Min(0)
  @IsOptional()
  scrapQuantity?: number = 0;
}

export class QueryProductionOrderDto {
  @ApiPropertyOptional({ example: 'DRAFT' })
  @IsString()
  @IsOptional()
  status?: string;

  @ApiPropertyOptional({ example: 'warehouse-uuid' })
  @IsString()
  @IsOptional()
  warehouseId?: string;

  @ApiPropertyOptional({ default: 1 })
  @Type(() => Number)
  @IsOptional()
  page?: number = 1;

  @ApiPropertyOptional({ default: 20 })
  @Type(() => Number)
  @IsOptional()
  limit?: number = 20;
}
