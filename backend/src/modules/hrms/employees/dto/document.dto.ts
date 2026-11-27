import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Min,
} from 'class-validator';

export class CreateEmployeeDocumentDto {
  @ApiProperty({
    enum: [
      'AADHAAR',
      'PAN',
      'RESUME',
      'OFFER_LETTER',
      'EXPERIENCE_LETTER',
      'EDUCATION_CERTIFICATE',
      'OTHER',
    ],
    example: 'RESUME',
  })
  @IsNotEmpty()
  @IsIn([
    'AADHAAR',
    'PAN',
    'RESUME',
    'OFFER_LETTER',
    'EXPERIENCE_LETTER',
    'EDUCATION_CERTIFICATE',
    'OTHER',
  ])
  documentType!: string;

  @ApiProperty({ example: 'Updated CV 2026' })
  @IsNotEmpty()
  @IsString()
  title!: string;

  @ApiProperty({ example: 'aarav_sharma_cv.pdf' })
  @IsNotEmpty()
  @IsString()
  fileName!: string;

  @ApiProperty({ example: 'https://storage.bizcore.io/docs/aarav_cv.pdf' })
  @IsNotEmpty()
  @IsString()
  fileUrl!: string;

  @ApiPropertyOptional({ example: 1048576, description: 'File size in bytes' })
  @IsOptional()
  @IsInt()
  @Min(0)
  fileSize?: number;

  @ApiPropertyOptional({ example: 'application/pdf' })
  @IsOptional()
  @IsString()
  mimeType?: string;

  @ApiPropertyOptional({ example: 'Verified from original hard copy' })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateEmployeeDocumentStatusDto {
  @ApiProperty({ enum: ['PENDING', 'VERIFIED', 'REJECTED'] })
  @IsNotEmpty()
  @IsIn(['PENDING', 'VERIFIED', 'REJECTED'])
  status!: string;

  @ApiPropertyOptional({ example: 'Document verified against DigiLocker records' })
  @IsOptional()
  @IsString()
  notes?: string;
}
