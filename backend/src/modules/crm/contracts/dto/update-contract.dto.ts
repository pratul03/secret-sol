import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { CreateContractDto } from './create-contract.dto';
import { IsIn, IsOptional } from 'class-validator';

export class UpdateContractDto extends PartialType(CreateContractDto) {
  @ApiPropertyOptional({ enum: ['DRAFT', 'ACTIVE', 'EXPIRED', 'TERMINATED'] })
  @IsOptional()
  @IsIn(['DRAFT', 'ACTIVE', 'EXPIRED', 'TERMINATED'])
  status?: string;
}
