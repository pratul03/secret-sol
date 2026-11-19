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

export class JournalLineDto {
  @ApiProperty({ example: 'account-uuid', description: 'Account ID' })
  @IsString()
  @IsNotEmpty()
  accountId!: string;

  @ApiPropertyOptional({ example: 'Payment to vendor for office supplies' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 5000, description: 'Debit amount' })
  @IsNumber()
  @Min(0)
  debit!: number;

  @ApiProperty({ example: 0, description: 'Credit amount' })
  @IsNumber()
  @Min(0)
  credit!: number;
}

export class CreateJournalEntryDto {
  @ApiPropertyOptional({ example: 'JV-2026-0001' })
  @IsString()
  @IsOptional()
  entryNumber?: string;

  @ApiProperty({ example: '2026-04-01', description: 'Journal date (YYYY-MM-DD)' })
  @IsDateString()
  date!: string;

  @ApiPropertyOptional({ example: 'MANUAL', default: 'MANUAL' })
  @IsString()
  @IsOptional()
  referenceType?: string;

  @ApiPropertyOptional({ example: 'INV-2026-0001' })
  @IsString()
  @IsOptional()
  referenceId?: string;

  @ApiProperty({ example: 'Monthly office rent payment adjustment' })
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiProperty({ type: [JournalLineDto] })
  @IsArray()
  @ArrayMinSize(2)
  @ValidateNested({ each: true })
  @Type(() => JournalLineDto)
  lines!: JournalLineDto[];
}
