import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateUomDto {
  @ApiProperty({ example: 'Pieces' })
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiProperty({ example: 'PCS' })
  @IsNotEmpty()
  @IsString()
  symbol!: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean = false;
}
