import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, Matches, Min } from 'class-validator';

export class CreateWorkShiftDto {
  @ApiProperty({ example: 'General Day Shift' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: '09:00', description: 'HH:mm format' })
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'startTime must be in HH:mm format',
  })
  startTime!: string;

  @ApiProperty({ example: '18:00', description: 'HH:mm format' })
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'endTime must be in HH:mm format',
  })
  endTime!: string;

  @ApiPropertyOptional({
    example: 15,
    default: 15,
    description: 'Grace period minutes for late mark',
  })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  graceMinutes?: number = 15;

  @ApiPropertyOptional({ example: 240, default: 240, description: 'Minimum minutes for half-day' })
  @Type(() => Number)
  @IsInt()
  @Min(60)
  @IsOptional()
  halfDayMinutes?: number = 240;

  @ApiPropertyOptional({ default: false })
  @IsBoolean()
  @IsOptional()
  isDefault?: boolean = false;
}
