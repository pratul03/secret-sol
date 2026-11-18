import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateShipmentDto {
  @ApiProperty({ example: 'SHP-2026-0001' })
  @IsString()
  @IsNotEmpty()
  shipmentNumber!: string;

  @ApiPropertyOptional({ example: 'delivery-note-uuid' })
  @IsString()
  @IsOptional()
  deliveryNoteId?: string;

  @ApiProperty({ example: 'party-uuid', description: 'Customer/Recipient ID' })
  @IsString()
  @IsNotEmpty()
  partyId!: string;

  @ApiPropertyOptional({ example: 'BlueDart Express' })
  @IsString()
  @IsOptional()
  carrier?: string;

  @ApiPropertyOptional({ example: 'BD-789456123IN' })
  @IsString()
  @IsOptional()
  trackingNumber?: string;

  @ApiPropertyOptional({ example: 'MH-04-AB-1234' })
  @IsString()
  @IsOptional()
  vehicleNumber?: string;

  @ApiPropertyOptional({ example: 'Ramesh Patil' })
  @IsString()
  @IsOptional()
  driverName?: string;

  @ApiPropertyOptional({ example: '+91 98201 98765' })
  @IsString()
  @IsOptional()
  driverPhone?: string;

  @ApiPropertyOptional({ example: '2026-05-02' })
  @IsDateString()
  @IsOptional()
  dispatchDate?: string;

  @ApiPropertyOptional({ example: 'Handle with care - fragile electronics' })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class DeliverShipmentDto {
  @ApiPropertyOptional({
    example: 'https://storage.bizcore.io/pod/pod-789456.pdf',
    description: 'Proof of Delivery URL',
  })
  @IsString()
  @IsOptional()
  podUrl?: string;

  @ApiPropertyOptional({ example: '2026-05-04' })
  @IsDateString()
  @IsOptional()
  deliveredDate?: string;
}
