import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateRegularizationDto {
  @ApiProperty({ description: 'Employee UUID' })
  @IsNotEmpty()
  @IsUUID()
  employeeId!: string;

  @ApiProperty({ example: '2026-11-20' })
  @IsNotEmpty()
  @IsDateString()
  attendanceDate!: string;

  @ApiPropertyOptional({ example: '2026-11-20T09:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  requestedCheckIn?: string;

  @ApiPropertyOptional({ example: '2026-11-20T18:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  requestedCheckOut?: string;

  @ApiProperty({ example: 'Biometric device offline, was working from client site' })
  @IsNotEmpty()
  @IsString()
  reason!: string;
}

export class RejectRegularizationDto {
  @ApiProperty({ example: 'No approval from line manager' })
  @IsNotEmpty()
  @IsString()
  rejectionReason!: string;
}
