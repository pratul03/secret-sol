import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateCycleDto {
  @ApiProperty({ description: 'Appraisal cycle name', example: 'FY2026 Annual Performance Cycle' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Start date (YYYY-MM-DD)', example: '2026-01-01' })
  @IsString()
  @IsNotEmpty()
  startDate!: string;

  @ApiProperty({ description: 'End date (YYYY-MM-DD)', example: '2026-12-31' })
  @IsString()
  @IsNotEmpty()
  endDate!: string;
}

export class CreateReviewDto {
  @ApiProperty({ description: 'Cycle ID' })
  @IsString()
  @IsNotEmpty()
  cycleId!: string;

  @ApiProperty({ description: 'Employee ID' })
  @IsString()
  @IsNotEmpty()
  employeeId!: string;

  @ApiPropertyOptional({ description: 'Self evaluation rating (1.0 to 5.0)', example: 4.5 })
  @IsNumber()
  @Min(1)
  @Max(5)
  @IsOptional()
  selfRating?: number;
}

export class UpdateReviewDto {
  @ApiPropertyOptional({ description: 'Manager evaluation rating (1.0 to 5.0)', example: 4.8 })
  @IsNumber()
  @Min(1)
  @Max(5)
  @IsOptional()
  managerRating?: number;

  @ApiPropertyOptional({ description: 'Final normalized rating (1.0 to 5.0)', example: 4.7 })
  @IsNumber()
  @Min(1)
  @Max(5)
  @IsOptional()
  finalRating?: number;

  @ApiPropertyOptional({ description: 'Appraisal feedback & development comments' })
  @IsString()
  @IsOptional()
  comments?: string;

  @ApiPropertyOptional({
    description: 'Stage status',
    enum: ['SELF_REVIEW', 'MANAGER_REVIEW', 'HR_REVIEW', 'COMPLETED'],
  })
  @IsString()
  @IsOptional()
  status?: string;
}

export class QueryReviewDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  cycleId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  employeeId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 20;
}

export class UpdateProbationDto {
  @ApiProperty({ enum: ['IN_REVIEW', 'CONFIRMED', 'EXTENDED'] })
  @IsString()
  @IsNotEmpty()
  status!: 'IN_REVIEW' | 'CONFIRMED' | 'EXTENDED';

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  managerComments?: string;
}
