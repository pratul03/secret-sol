import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreateJobDto {
  @ApiProperty({ description: 'Job position title', example: 'Senior Backend Engineer' })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiPropertyOptional({ description: 'Job requisition code', example: 'REQ-2026-001' })
  @IsString()
  @IsOptional()
  jobCode?: string;

  @ApiProperty({ description: 'Department name', example: 'Engineering' })
  @IsString()
  @IsNotEmpty()
  department!: string;

  @ApiPropertyOptional({ description: 'Designation / Level', example: 'Senior Backend Engineer' })
  @IsString()
  @IsOptional()
  designation?: string;

  @ApiPropertyOptional({ description: 'Work location', example: 'Bangalore (Hybrid)' })
  @IsString()
  @IsOptional()
  location?: string;

  @ApiPropertyOptional({ description: 'Work Mode (ON_SITE, HYBRID, REMOTE)', example: 'HYBRID' })
  @IsString()
  @IsOptional()
  workMode?: string;

  @ApiPropertyOptional({ description: 'Employment type', example: 'Full Time' })
  @IsString()
  @IsOptional()
  type?: string;

  @ApiPropertyOptional({ description: 'Number of open vacancies', example: 2 })
  @IsInt()
  @Min(1)
  @IsOptional()
  openings?: number;

  @ApiPropertyOptional({ description: 'Minimum experience in years', example: 3 })
  @IsInt()
  @IsOptional()
  experienceMin?: number;

  @ApiPropertyOptional({ description: 'Maximum experience in years', example: 7 })
  @IsInt()
  @IsOptional()
  experienceMax?: number;

  @ApiPropertyOptional({ description: 'Minimum annual CTC in salaryCurrency', example: 1800000 })
  @IsNumber()
  @IsOptional()
  salaryMin?: number;

  @ApiPropertyOptional({ description: 'Maximum annual CTC in salaryCurrency', example: 3200000 })
  @IsNumber()
  @IsOptional()
  salaryMax?: number;

  @ApiPropertyOptional({ description: 'Currency code', example: 'INR' })
  @IsString()
  @IsOptional()
  salaryCurrency?: string;

  @ApiPropertyOptional({ description: 'Display salary range on careers page', example: true })
  @IsBoolean()
  @IsOptional()
  showSalary?: boolean;

  @ApiPropertyOptional({
    description: 'Target skills list',
    example: ['NestJS', 'React', 'PostgreSQL'],
  })
  @IsArray()
  @IsOptional()
  skills?: string[];

  @ApiPropertyOptional({ description: 'Job overview and mission' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: 'Core day-to-day responsibilities' })
  @IsString()
  @IsOptional()
  responsibilities?: string;

  @ApiPropertyOptional({ description: 'Mandatory technical requirements and qualifications' })
  @IsString()
  @IsOptional()
  requirements?: string;

  @ApiPropertyOptional({ description: 'Company benefits, perks, and bonuses' })
  @IsString()
  @IsOptional()
  benefits?: string;

  @ApiPropertyOptional({ description: 'Application closing deadline', example: '2026-06-30' })
  @IsString()
  @IsOptional()
  deadline?: string;

  @ApiPropertyOptional({ description: 'Initial status', example: 'PUBLISHED' })
  @IsString()
  @IsOptional()
  status?: string;
}

export class QueryJobDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  department?: string;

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
