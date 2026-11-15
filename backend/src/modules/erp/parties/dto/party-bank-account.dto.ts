import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';

export class CreatePartyBankAccountDto {
  @ApiProperty({ example: 'Acme Technologies Pvt Ltd' })
  @IsNotEmpty()
  @IsString()
  accountHolder!: string;

  @ApiProperty({ example: 'HDFC Bank' })
  @IsNotEmpty()
  @IsString()
  bankName!: string;

  @ApiProperty({ example: '50200012345678' })
  @IsNotEmpty()
  @IsString()
  accountNumber!: string;

  @ApiProperty({ example: 'HDFC0000123', description: '11-character Indian IFSC code' })
  @IsNotEmpty()
  @IsString()
  @Matches(/^[A-Z]{4}0[A-Z0-9]{6}$/, {
    message: 'Invalid IFSC code format (must be 4 letters, 0, then 6 alphanumeric characters)',
  })
  ifscCode!: string;

  @ApiPropertyOptional({ example: 'Andheri East Branch' })
  @IsOptional()
  @IsString()
  branchName?: string;

  @ApiPropertyOptional({ enum: ['CURRENT', 'SAVINGS'], default: 'CURRENT' })
  @IsOptional()
  @IsIn(['CURRENT', 'SAVINGS'])
  accountType?: 'CURRENT' | 'SAVINGS' = 'CURRENT';

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean = false;
}
