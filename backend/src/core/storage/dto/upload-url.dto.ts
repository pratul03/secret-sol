import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';

export class RequestUploadUrlDto {
  @ApiProperty({
    example: 'receipts/uber-receipt-001.pdf',
    description: 'Desired S3 file key or filename',
  })
  @IsString()
  @IsNotEmpty()
  filename!: string;

  @ApiProperty({ example: 'application/pdf', description: 'MIME type of the file' })
  @IsString()
  @IsNotEmpty()
  contentType!: string;

  @ApiPropertyOptional({ example: 'expense-receipts', description: 'Category/Folder prefix' })
  @IsString()
  @IsOptional()
  folder?: string;

  @ApiPropertyOptional({
    example: 900,
    default: 900,
    description: 'Expiry in seconds (default: 15 mins)',
  })
  @Type(() => Number)
  @IsInt()
  @Min(60)
  @Max(3600)
  @IsOptional()
  expiresIn?: number = 900;
}
