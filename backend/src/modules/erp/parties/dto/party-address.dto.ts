import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsNotEmpty, IsOptional, IsString, Length } from 'class-validator';

export class CreatePartyAddressDto {
  @ApiProperty({ enum: ['BILLING', 'SHIPPING', 'REGISTERED'], default: 'BILLING' })
  @IsNotEmpty()
  @IsIn(['BILLING', 'SHIPPING', 'REGISTERED'])
  addressType!: 'BILLING' | 'SHIPPING' | 'REGISTERED';

  @ApiProperty({ example: '123 Tech Park, Phase 1' })
  @IsNotEmpty()
  @IsString()
  addressLine1!: string;

  @ApiPropertyOptional({ example: 'MIDC Industrial Area, Andheri East' })
  @IsOptional()
  @IsString()
  addressLine2?: string;

  @ApiProperty({ example: 'Mumbai' })
  @IsNotEmpty()
  @IsString()
  city!: string;

  @ApiProperty({ example: 'Maharashtra' })
  @IsNotEmpty()
  @IsString()
  state!: string;

  @ApiPropertyOptional({ example: '27', description: '2-digit GST State Code' })
  @IsOptional()
  @IsString()
  @Length(2, 2)
  stateCode?: string;

  @ApiProperty({ example: '400093' })
  @IsNotEmpty()
  @IsString()
  pincode!: string;

  @ApiPropertyOptional({ default: 'IN', example: 'IN' })
  @IsOptional()
  @IsString()
  country?: string = 'IN';

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean = false;
}
