import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';
import { PaginationQueryDto } from '@/core/common/dto';

export class QueryLeadDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    description: 'Filter by status (NEW, CONTACTED, QUALIFIED, UNQUALIFIED, CONVERTED)',
  })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ description: 'Filter by source' })
  @IsOptional()
  @IsString()
  source?: string;

  @ApiPropertyOptional({ description: 'Filter by sales rep user UUID' })
  @IsOptional()
  @IsUUID()
  assignedToId?: string;
}
