import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString, IsUUID } from 'class-validator';
import { PaginationQueryDto } from '@/core/common/dto';

export class QueryPurchaseOrderDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Filter by vendor party UUID' })
  @IsOptional()
  @IsUUID()
  partyId?: string;

  @ApiPropertyOptional({
    description:
      'Filter by status (DRAFT, PENDING_APPROVAL, APPROVED, ORDERED, RECEIVED, CANCELLED)',
  })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ description: 'Start date filter' })
  @IsOptional()
  @IsDateString()
  fromDate?: string;

  @ApiPropertyOptional({ description: 'End date filter' })
  @IsOptional()
  @IsDateString()
  toDate?: string;
}

export class QueryGoodsReceiptDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Filter by warehouse UUID' })
  @IsOptional()
  @IsUUID()
  warehouseId?: string;

  @ApiPropertyOptional({ description: 'Filter by purchase order UUID' })
  @IsOptional()
  @IsUUID()
  purchaseOrderId?: string;
}

export class QueryVendorBillDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Filter by vendor party UUID' })
  @IsOptional()
  @IsUUID()
  partyId?: string;

  @ApiPropertyOptional({
    description: 'Filter by status (DRAFT, APPROVED, PAID, PARTIALLY_PAID, OVERDUE, VOID)',
  })
  @IsOptional()
  @IsString()
  status?: string;
}
