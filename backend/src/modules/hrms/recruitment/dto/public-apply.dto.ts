import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class PublicApplyDto {
  @ApiProperty({ example: 'Aditya Rao' })
  @IsString()
  @IsNotEmpty()
  candidateName!: string;

  @ApiProperty({ example: 'aditya.rao@gmail.com' })
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @ApiPropertyOptional({ example: '+91 98111 22334' })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiPropertyOptional({ example: 'Bangalore' })
  @IsString()
  @IsOptional()
  currentCity?: string;

  @ApiPropertyOptional({ example: 'Infosys Ltd' })
  @IsString()
  @IsOptional()
  currentCompany?: string;

  @ApiPropertyOptional({ example: 'Senior Software Engineer' })
  @IsString()
  @IsOptional()
  currentDesignation?: string;

  @ApiPropertyOptional({ example: 4.5 })
  @IsNumber()
  @IsOptional()
  experienceYears?: number;

  @ApiPropertyOptional({ example: 1800000 })
  @IsNumber()
  @IsOptional()
  currentCtc?: number;

  @ApiPropertyOptional({ example: 2400000 })
  @IsNumber()
  @IsOptional()
  expectedCtc?: number;

  @ApiPropertyOptional({ example: '30 Days' })
  @IsString()
  @IsOptional()
  noticePeriod?: string;

  @ApiPropertyOptional({ example: ['NestJS', 'React', 'PostgreSQL'] })
  @IsArray()
  @IsOptional()
  skills?: string[];

  @ApiPropertyOptional({ example: 'https://linkedin.com/in/adityarao' })
  @IsString()
  @IsOptional()
  linkedInUrl?: string;

  @ApiPropertyOptional({ example: 'https://github.com/adityarao' })
  @IsString()
  @IsOptional()
  portfolioUrl?: string;

  @ApiPropertyOptional({ example: 'Aditya_Rao_Resume.pdf' })
  @IsString()
  @IsOptional()
  resumeFileName?: string;

  @ApiPropertyOptional({ example: 245000 })
  @IsNumber()
  @IsOptional()
  resumeFileSize?: number;

  @ApiPropertyOptional({ example: 'https://storage.bizcore.io/resumes/aditya-rao.pdf' })
  @IsString()
  @IsOptional()
  resumeUrl?: string;

  @ApiPropertyOptional({ example: 'I am excited about this opportunity...' })
  @IsString()
  @IsOptional()
  coverLetter?: string;

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  @IsOptional()
  consentAccepted?: boolean;

  @ApiPropertyOptional({
    example: 'Passionate backend engineer with 5 years of NestJS experience.',
  })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiPropertyOptional({ example: 'linkedin' })
  @IsString()
  @IsOptional()
  utmSource?: string;

  @ApiPropertyOptional({ example: 'job_post' })
  @IsString()
  @IsOptional()
  utmMedium?: string;

  @ApiPropertyOptional({ example: 'q1_hiring' })
  @IsString()
  @IsOptional()
  utmCampaign?: string;
}
