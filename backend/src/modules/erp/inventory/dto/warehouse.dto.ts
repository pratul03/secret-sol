import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateWarehouseDto {
  @ApiProperty({ example: 'Bhiwandi Central Fulfillment Center' })
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiProperty({ example: 'WH-BHIWANDI' })
  @IsNotEmpty()
  @IsString()
  code!: string;

  @ApiPropertyOptional({ example: 'Building B, Logistic Hub, NH3' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: 'Thane' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ example: 'Maharashtra' })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiPropertyOptional({ example: '421302' })
  @IsOptional()
  @IsString()
  pincode?: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean = false;
}

export class UpdateWarehouseDto extends PartialType(CreateWarehouseDto) {
  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class CreateWarehouseLocationDto {
  @ApiProperty({ example: 'Aisle 1, Rack B, Bin 3' })
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiProperty({ example: 'A-01-B-03' })
  @IsNotEmpty()
  @IsString()
  code!: string;
}
