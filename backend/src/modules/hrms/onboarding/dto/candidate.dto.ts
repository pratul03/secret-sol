import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEmail, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateCandidateDto {
  @ApiProperty({ description: 'Candidate full name', example: 'Neha Deshmukh' })
  @IsString()
  @IsNotEmpty()
  fullName!: string;

  @ApiProperty({ description: 'Candidate email address' })
  @IsEmail()
  email!: string;

  @ApiPropertyOptional({ description: 'Candidate contact phone' })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ description: 'Hired role title', example: 'Senior Backend Engineer' })
  @IsString()
  @IsNotEmpty()
  roleTitle!: string;

  @ApiProperty({ description: 'Department', example: 'Engineering' })
  @IsString()
  @IsNotEmpty()
  department!: string;

  @ApiProperty({ description: 'Joining date (YYYY-MM-DD)', example: '2026-03-01' })
  @IsString()
  @IsNotEmpty()
  joiningDate!: string;

  @ApiPropertyOptional({ description: 'Annual CTC in INR', example: 1800000 })
  @IsNumber()
  @IsOptional()
  ctc?: number;
}

export class QueryCandidateDto {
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
