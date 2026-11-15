import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';
import { PaginationQueryDto } from '@/core/common/dto';

export class QueryContractDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Filter by customer party UUID' })
  @IsOptional()
  @IsUUID()
  partyId?: string;

  @ApiPropertyOptional({ description: 'Filter by status (DRAFT, ACTIVE, EXPIRED, TERMINATED)' })
  @IsOptional()
  @IsString()
  status?: string;
}
