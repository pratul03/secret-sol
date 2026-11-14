import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsIn, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateCrmActivityDto {
  @ApiProperty({
    enum: ['CALL', 'EMAIL', 'MEETING', 'NOTE', 'TASK'],
    example: 'CALL',
  })
  @IsNotEmpty()
  @IsIn(['CALL', 'EMAIL', 'MEETING', 'NOTE', 'TASK'])
  activityType!: string;

  @ApiProperty({ example: 'Introductory demo discussion' })
  @IsNotEmpty()
  @IsString()
  subject!: string;

  @ApiPropertyOptional({ example: 'Discussed timeline for pilot rollout in Q1' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Linked Lead UUID' })
  @IsOptional()
  @IsUUID()
  leadId?: string;

  @ApiPropertyOptional({ description: 'Linked Deal UUID' })
  @IsOptional()
  @IsUUID()
  dealId?: string;

  @ApiPropertyOptional({ description: 'Linked Contact UUID' })
  @IsOptional()
  @IsUUID()
  contactId?: string;

  @ApiPropertyOptional({ example: '2026-11-22T15:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  dueAt?: string;

  @ApiPropertyOptional({ example: '2026-11-20T17:30:00.000Z' })
  @IsOptional()
  @IsDateString()
  completedAt?: string;
}
