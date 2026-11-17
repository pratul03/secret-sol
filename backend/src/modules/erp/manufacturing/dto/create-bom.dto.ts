import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

export class BomItemDto {
  @ApiProperty({ example: 'raw-mat-prod-uuid' })
  @IsString()
  @IsNotEmpty()
  productId!: string;

  @ApiProperty({ example: 2.5, description: 'Quantity required per BOM target unit' })
  @IsNumber()
  @Min(0.0001)
  quantity!: number;

  @ApiPropertyOptional({ example: 2.0, default: 0, description: 'Expected scrap %' })
  @IsNumber()
  @Min(0)
  @IsOptional()
  scrapPercentage?: number = 0;

  @ApiPropertyOptional({ example: 'Cut into 10cm rods' })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class CreateBomDto {
  @ApiProperty({ example: 'BOM-2026-0001' })
  @IsString()
  @IsNotEmpty()
  bomNumber!: string;

  @ApiProperty({ example: 'finished-good-uuid' })
  @IsString()
  @IsNotEmpty()
  productId!: string;

  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsNumber()
  @Min(0.0001)
  @IsOptional()
  quantity?: number = 1;

  @ApiPropertyOptional({ example: 'Standard manufacturing assembly instructions' })
  @IsString()
  @IsOptional()
  instructions?: string;

  @ApiPropertyOptional({ default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean = true;

  @ApiProperty({ type: [BomItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => BomItemDto)
  items!: BomItemDto[];
}
