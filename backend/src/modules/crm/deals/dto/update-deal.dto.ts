import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { CreateDealDto } from './create-deal.dto';
import { IsDateString, IsOptional, IsString } from 'class-validator';

export class UpdateDealDto extends PartialType(CreateDealDto) {
  @ApiPropertyOptional({ example: 'Competitor offered lower pricing' })
  @IsOptional()
  @IsString()
  lostReason?: string;

  @ApiPropertyOptional({ example: '2026-11-20T18:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  closedAt?: string;
}
