import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export class CreatePaymentReceiptDto {
  @ApiProperty({ example: 'RCT-2026-0001' })
  @IsNotEmpty()
  @IsString()
  receiptNumber!: string;

  @ApiProperty({ description: 'Customer Party UUID' })
  @IsNotEmpty()
  @IsUUID()
  partyId!: string;

  @ApiPropertyOptional({ description: 'Linked Invoice UUID' })
  @IsOptional()
  @IsUUID()
  invoiceId?: string;

  @ApiProperty({
    enum: ['UPI', 'BANK_TRANSFER', 'CHEQUE', 'CASH', 'CARD'],
    default: 'BANK_TRANSFER',
  })
  @IsNotEmpty()
  @IsIn(['UPI', 'BANK_TRANSFER', 'CHEQUE', 'CASH', 'CARD'])
  paymentMethod!: 'UPI' | 'BANK_TRANSFER' | 'CHEQUE' | 'CASH' | 'CARD';

  @ApiProperty({ example: 25000, description: 'Payment amount received' })
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  amount!: number;

  @ApiPropertyOptional({
    example: 'UTR123456789012',
    description: 'Transaction ref / UTR / Cheque number',
  })
  @IsOptional()
  @IsString()
  referenceNumber?: string;

  @ApiProperty({ example: '2026-11-20T14:30:00.000Z' })
  @IsNotEmpty()
  @IsDateString()
  receivedDate!: string;

  @ApiPropertyOptional({ example: 'Advance received via IMPS' })
  @IsOptional()
  @IsString()
  notes?: string;
}
