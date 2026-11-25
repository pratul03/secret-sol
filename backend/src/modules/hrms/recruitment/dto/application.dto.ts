import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreateApplicationDto {
  @ApiProperty({ description: 'Target job ID' })
  @IsString()
  @IsNotEmpty()
  jobId!: string;

  @ApiProperty({ description: 'Candidate full name', example: 'Aditya Rao' })
  @IsString()
  @IsNotEmpty()
  candidateName!: string;

  @ApiProperty({ description: 'Candidate email address' })
  @IsEmail()
  email!: string;

  @ApiPropertyOptional({ description: 'Candidate phone number' })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiPropertyOptional({ description: 'Resume URL or document link' })
  @IsString()
  @IsOptional()
  resumeUrl?: string;

  @ApiPropertyOptional({ description: 'Recruiter notes' })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateStageDto {
  @ApiProperty({
    description: 'Updated hiring stage',
    enum: ['APPLIED', 'SCREENING', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED'],
  })
  @IsString()
  @IsNotEmpty()
  stage!: 'APPLIED' | 'SCREENING' | 'INTERVIEW' | 'OFFER' | 'HIRED' | 'REJECTED';
}

export class CreateScorecardDto {
  @ApiProperty({ description: 'Technical rating (1.0 to 5.0)', example: 4.5 })
  @IsNumber()
  @Min(1)
  @Max(5)
  technicalRating!: number;

  @ApiProperty({ description: 'Culture & communication rating (1.0 to 5.0)', example: 5.0 })
  @IsNumber()
  @Min(1)
  @Max(5)
  cultureRating!: number;

  @ApiProperty({
    description: 'Hiring recommendation',
    enum: ['STRONG_HIRE', 'HIRE', 'HOLD', 'REJECT'],
  })
  @IsString()
  @IsNotEmpty()
  recommendation!: 'STRONG_HIRE' | 'HIRE' | 'HOLD' | 'REJECT';

  @ApiPropertyOptional({ description: 'Interviewer feedback' })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class QueryApplicationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  jobId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  stage?: string;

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
