import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator';

export class CreateLeadDto {
  @ApiProperty({ example: 'LEAD-2026-0001' })
  @IsNotEmpty()
  @IsString()
  leadNumber!: string;

  @ApiProperty({ example: 'Vikram' })
  @IsNotEmpty()
  @IsString()
  firstName!: string;

  @ApiPropertyOptional({ example: 'Mehta' })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiPropertyOptional({ example: 'vikram.mehta@fintechcorp.in' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: '+91 9811223344' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: 'FinTech Corp India Pvt Ltd' })
  @IsOptional()
  @IsString()
  companyName?: string;

  @ApiPropertyOptional({
    enum: ['WEBSITE', 'REFERRAL', 'COLD_OUTREACH', 'CAMPAIGN', 'WHATSAPP', 'OTHER'],
    default: 'WEBSITE',
  })
  @IsOptional()
  @IsIn(['WEBSITE', 'REFERRAL', 'COLD_OUTREACH', 'CAMPAIGN', 'WHATSAPP', 'OTHER'])
  source?: string = 'WEBSITE';

  @ApiPropertyOptional({ example: 50, default: 0, description: 'Lead propensity score (0-100)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(100)
  score?: number = 0;

  @ApiPropertyOptional({ description: 'Assigned Sales Rep User UUID' })
  @IsOptional()
  @IsUUID()
  assignedToId?: string;

  @ApiPropertyOptional({ example: 'Inquired about enterprise multi-tenant ERP setup' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  customFields?: Record<string, unknown>;
}
