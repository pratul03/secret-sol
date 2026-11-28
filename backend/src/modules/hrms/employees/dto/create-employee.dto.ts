import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Min,
} from 'class-validator';

export class CreateEmployeeDto {
  @ApiProperty({ example: 'EMP-001' })
  @IsNotEmpty()
  @IsString()
  employeeCode!: string;

  @ApiProperty({ example: 'Aarav' })
  @IsNotEmpty()
  @IsString()
  firstName!: string;

  @ApiProperty({ example: 'Sharma' })
  @IsNotEmpty()
  @IsString()
  lastName!: string;

  @ApiProperty({ example: 'aarav.sharma@company.com' })
  @IsNotEmpty()
  @IsEmail()
  email!: string;

  @ApiPropertyOptional({ example: '+91 9876543210' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: 'https://images.unsplash.com/photo-1...' })
  @IsOptional()
  @IsString()
  avatar?: string;

  @ApiPropertyOptional({ example: '1995-08-15' })
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @ApiPropertyOptional({ enum: ['MALE', 'FEMALE', 'OTHER'] })
  @IsOptional()
  @IsIn(['MALE', 'FEMALE', 'OTHER'])
  gender?: string;

  @ApiPropertyOptional({ example: 'O+' })
  @IsOptional()
  @IsString()
  bloodGroup?: string;

  @ApiPropertyOptional({ enum: ['SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED'] })
  @IsOptional()
  @IsIn(['SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED'])
  maritalStatus?: string;

  @ApiProperty({ example: '2026-01-15' })
  @IsNotEmpty()
  @IsDateString()
  joiningDate!: string;

  @ApiPropertyOptional({ example: '2026-07-15' })
  @IsOptional()
  @IsDateString()
  confirmationDate?: string;

  @ApiPropertyOptional({ enum: ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERN'] })
  @IsOptional()
  @IsIn(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERN'])
  employmentType?: string;

  @ApiPropertyOptional({ enum: ['ONSITE', 'REMOTE', 'HYBRID'] })
  @IsOptional()
  @IsIn(['ONSITE', 'REMOTE', 'HYBRID'])
  workMode?: string;

  @ApiPropertyOptional({ example: 90 })
  @IsOptional()
  @IsInt()
  @Min(0)
  probationPeriodDays?: number;

  @ApiPropertyOptional({ example: '2026-04-15' })
  @IsOptional()
  @IsDateString()
  probationEndDate?: string;

  @ApiPropertyOptional({ enum: ['IN_PROBATION', 'CONFIRMED', 'EXTENDED'] })
  @IsOptional()
  @IsIn(['IN_PROBATION', 'CONFIRMED', 'EXTENDED'])
  probationStatus?: string;

  @ApiPropertyOptional({ example: 30 })
  @IsOptional()
  @IsInt()
  @Min(0)
  noticePeriodDays?: number;

  @ApiPropertyOptional({ description: 'Department UUID' })
  @IsOptional()
  @IsUUID()
  departmentId?: string;

  @ApiPropertyOptional({ description: 'Designation UUID' })
  @IsOptional()
  @IsUUID()
  designationId?: string;

  @ApiPropertyOptional({ description: 'Team UUID' })
  @IsOptional()
  @IsUUID()
  teamId?: string;

  @ApiPropertyOptional({ description: 'Reporting Manager Employee UUID' })
  @IsOptional()
  @IsUUID()
  managerId?: string;

  @ApiPropertyOptional({ description: 'Linked User account UUID for self-service' })
  @IsOptional()
  @IsUUID()
  userId?: string;

  // Emergency Contact
  @ApiPropertyOptional({ example: 'Priya Sharma' })
  @IsOptional()
  @IsString()
  emergencyContactName?: string;

  @ApiPropertyOptional({ example: '+91 9876543211' })
  @IsOptional()
  @IsString()
  emergencyContactPhone?: string;

  @ApiPropertyOptional({ example: 'Spouse' })
  @IsOptional()
  @IsString()
  emergencyContactRelation?: string;

  // Addresses
  @ApiPropertyOptional({ description: 'Current residential address' })
  @IsOptional()
  @IsObject()
  currentAddress?: Record<string, unknown>;

  @ApiPropertyOptional({ description: 'Permanent address' })
  @IsOptional()
  @IsObject()
  permanentAddress?: Record<string, unknown>;

  // Statutory Credentials
  @ApiPropertyOptional({ example: 'ABCDE1234F', description: 'Indian PAN number' })
  @IsOptional()
  @IsString()
  @Matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, { message: 'Invalid PAN format' })
  pan?: string;

  @ApiPropertyOptional({ example: '123456789012', description: '12-digit Indian Aadhaar' })
  @IsOptional()
  @IsString()
  @Matches(/^[0-9]{12}$/, { message: 'Aadhaar must be exactly 12 digits' })
  aadhaar?: string;

  @ApiPropertyOptional({ example: '100987654321', description: '12-digit EPFO UAN' })
  @IsOptional()
  @IsString()
  uan?: string;

  @ApiPropertyOptional({ example: 'MH/BAN/0012345/000/0000123' })
  @IsOptional()
  @IsString()
  pfNumber?: string;

  @ApiPropertyOptional({ example: '31000123450000101' })
  @IsOptional()
  @IsString()
  esiNumber?: string;

  @ApiPropertyOptional({ example: '50100234567890' })
  @IsOptional()
  @IsString()
  bankAccountNumber?: string;

  @ApiPropertyOptional({ example: 'HDFC0000123' })
  @IsOptional()
  @IsString()
  bankIfsc?: string;

  @ApiPropertyOptional({ example: 'HDFC Bank' })
  @IsOptional()
  @IsString()
  bankName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  customFields?: Record<string, unknown>;
}
