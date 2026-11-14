import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateDealStageDto {
  @ApiProperty({
    enum: ['PROSPECTING', 'QUALIFICATION', 'PROPOSAL', 'NEGOTIATION', 'CLOSED_WON', 'CLOSED_LOST'],
  })
  @IsNotEmpty()
  @IsIn(['PROSPECTING', 'QUALIFICATION', 'PROPOSAL', 'NEGOTIATION', 'CLOSED_WON', 'CLOSED_LOST'])
  stage!: string;

  @ApiPropertyOptional({ example: 'Budget frozen by client board' })
  @IsOptional()
  @IsString()
  lostReason?: string;
}
