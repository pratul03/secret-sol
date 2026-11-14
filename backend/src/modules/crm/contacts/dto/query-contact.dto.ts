import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';
import { PaginationQueryDto } from '@/core/common/dto';

export class QueryCrmContactDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Filter by customer party UUID' })
  @IsOptional()
  @IsUUID()
  partyId?: string;
}
