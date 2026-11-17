import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString, IsUUID } from 'class-validator';
import { PaginationQueryDto } from '@/core/common/dto';

export class QuerySalesOrderDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Filter by customer party UUID' })
  @IsOptional()
  @IsUUID()
  partyId?: string;

  @ApiPropertyOptional({
    description: 'Filter by status (DRAFT, CONFIRMED, IN_PROGRESS, SHIPPED, DELIVERED, CANCELLED)',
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

export class QuerySalesInvoiceDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Filter by customer party UUID' })
  @IsOptional()
  @IsUUID()
  partyId?: string;

  @ApiPropertyOptional({
    description: 'Filter by status (DRAFT, ISSUED, PARTIALLY_PAID, PAID, OVERDUE, VOID)',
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

export class QueryPaymentReceiptDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Filter by customer party UUID' })
  @IsOptional()
  @IsUUID()
  partyId?: string;

  @ApiPropertyOptional({ description: 'Filter by invoice UUID' })
  @IsOptional()
  @IsUUID()
  invoiceId?: string;
}
