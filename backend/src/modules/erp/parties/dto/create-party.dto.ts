import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Length,
  Matches,
  Min,
} from 'class-validator';

export class CreatePartyDto {
  @ApiProperty({ description: 'Party legal or trade name', example: 'Acme Technologies Pvt Ltd' })
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiProperty({ description: 'Unique party code within company', example: 'CUST-0001' })
  @IsNotEmpty()
  @IsString()
  code!: string;

  @ApiPropertyOptional({ enum: ['COMPANY', 'INDIVIDUAL'], default: 'COMPANY' })
  @IsOptional()
  @IsIn(['COMPANY', 'INDIVIDUAL'])
  partyType?: 'COMPANY' | 'INDIVIDUAL';

  @ApiPropertyOptional({ default: false, description: 'True if party is a customer' })
  @IsOptional()
  @IsBoolean()
  isCustomer?: boolean;

  @ApiPropertyOptional({ default: false, description: 'True if party is a vendor/supplier' })
  @IsOptional()
  @IsBoolean()
  isVendor?: boolean;

  @ApiPropertyOptional({ example: 'contact@acme.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: '+91 22 12345678' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: '+91 9876543210' })
  @IsOptional()
  @IsString()
  mobile?: string;

  @ApiPropertyOptional({ example: 'https://acme.com' })
  @IsOptional()
  @IsString()
  website?: string;

  @ApiPropertyOptional({ example: '27AABCU9603R1ZM', description: '15-character Indian GSTIN' })
  @IsOptional()
  @IsString()
  @Matches(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, {
    message: 'Invalid GSTIN format (must be 15 characters alphanumeric)',
  })
  gstin?: string;

  @ApiPropertyOptional({ example: 'AABCU9603R', description: '10-character Indian PAN' })
  @IsOptional()
  @IsString()
  @Matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, {
    message: 'Invalid PAN format (must be 10 characters alphanumeric)',
  })
  pan?: string;

  @ApiPropertyOptional({ default: 'INR', example: 'INR' })
  @IsOptional()
  @IsString()
  @Length(3, 3)
  currency?: string;

  @ApiPropertyOptional({ description: 'Allowed credit limit in currency', example: 500000 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  creditLimit?: number;

  @ApiPropertyOptional({ description: 'Credit period in days', example: 30 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  creditPeriodDays?: number;

  @ApiPropertyOptional({ description: 'Extensible JSON custom attributes', example: {} })
  @IsOptional()
  @IsObject()
  customFields?: Record<string, unknown>;
}
