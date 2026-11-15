import { PartialType } from '@nestjs/swagger';
import { CreatePartyDto } from './create-party.dto';
import { IsBoolean, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdatePartyDto extends PartialType(CreatePartyDto) {
  @ApiPropertyOptional({ description: 'Party active status' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
