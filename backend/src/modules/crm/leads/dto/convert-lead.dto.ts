import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class ConvertLeadDto {
  @ApiPropertyOptional({ default: true, description: 'Create customer account party' })
  @IsOptional()
  @IsBoolean()
  createCustomer?: boolean = true;

  @ApiPropertyOptional({ default: true, description: 'Create deal opportunity' })
  @IsOptional()
  @IsBoolean()
  createDeal?: boolean = true;

  @ApiPropertyOptional({ example: 'Enterprise Licensing Deal' })
  @IsOptional()
  @IsString()
  dealTitle?: string;

  @ApiPropertyOptional({ example: 500000 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  dealAmount?: number;
}
