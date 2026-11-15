import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export class CreateContractDto {
  @ApiProperty({ example: 'CTR-2026-0001' })
  @IsNotEmpty()
  @IsString()
  contractNumber!: string;

  @ApiProperty({ example: 'Annual Software Maintenance Agreement' })
  @IsNotEmpty()
  @IsString()
  title!: string;

  @ApiProperty({ description: 'Customer Party UUID' })
  @IsNotEmpty()
  @IsUUID()
  partyId!: string;

  @ApiPropertyOptional({ description: 'Linked Deal UUID' })
  @IsOptional()
  @IsUUID()
  dealId?: string;

  @ApiProperty({ example: '2026-01-01' })
  @IsNotEmpty()
  @IsDateString()
  startDate!: string;

  @ApiProperty({ example: '2026-12-31' })
  @IsNotEmpty()
  @IsDateString()
  endDate!: string;

  @ApiProperty({ example: 1200000, description: 'Annual contract value' })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  value!: number;

  @ApiPropertyOptional({ default: 'INR' })
  @IsOptional()
  @IsString()
  currency?: string = 'INR';

  @ApiPropertyOptional({ example: 'SLA guarantees 99.9% uptime with 4hr response window' })
  @IsOptional()
  @IsString()
  terms?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  customFields?: Record<string, unknown>;
}
