import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateTaxRateDto {
  @ApiProperty({ example: 'GST 18%', description: 'Descriptive tax name' })
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiProperty({ example: 'GST_18', description: 'Unique tax code' })
  @IsNotEmpty()
  @IsString()
  code!: string;

  @ApiProperty({ example: 0.09, description: 'CGST decimal rate (e.g. 0.09 for 9%)' })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(1)
  cgstRate!: number;

  @ApiProperty({ example: 0.09, description: 'SGST decimal rate (e.g. 0.09 for 9%)' })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(1)
  sgstRate!: number;

  @ApiProperty({ example: 0.18, description: 'IGST decimal rate (e.g. 0.18 for 18%)' })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(1)
  igstRate!: number;

  @ApiPropertyOptional({ example: 0, default: 0, description: 'Compensation cess rate' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(1)
  cessRate?: number = 0;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean = false;
}

export class UpdateTaxRateDto extends PartialType(CreateTaxRateDto) {
  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
