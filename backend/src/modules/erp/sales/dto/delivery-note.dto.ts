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

export class DeliveryNoteItemDto {
  @ApiProperty({ example: 'prod-uuid' })
  @IsString()
  @IsNotEmpty()
  productId!: string;

  @ApiProperty({ example: 10 })
  @IsNumber()
  @Min(0.0001)
  quantity!: number;
}

export class CreateDeliveryNoteDto {
  @ApiProperty({ example: 'DN-2026-0001' })
  @IsString()
  @IsNotEmpty()
  deliveryNumber!: string;

  @ApiPropertyOptional({ example: 'so-uuid' })
  @IsString()
  @IsOptional()
  salesOrderId?: string;

  @ApiProperty({ example: 'party-uuid' })
  @IsString()
  @IsNotEmpty()
  partyId!: string;

  @ApiProperty({ example: 'wh-uuid' })
  @IsString()
  @IsNotEmpty()
  warehouseId!: string;

  @ApiProperty({ example: '2026-04-05' })
  @IsDateString()
  deliveryDate!: string;

  @ApiPropertyOptional({ example: 'TRACK-987654321' })
  @IsString()
  @IsOptional()
  trackingNumber?: string;

  @ApiPropertyOptional({ example: 'BlueDart Express' })
  @IsString()
  @IsOptional()
  transporter?: string;

  @ApiPropertyOptional({ example: 'Handle with care fragile electronics' })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiProperty({ type: [DeliveryNoteItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => DeliveryNoteItemDto)
  items!: DeliveryNoteItemDto[];
}

export class QueryDeliveryNoteDto {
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
