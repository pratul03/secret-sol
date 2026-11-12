import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDateString, IsNotEmpty, IsNumber, IsString, IsUUID, Min } from 'class-validator';

export class CreateLeaveRequestDto {
  @ApiProperty({ description: 'Employee UUID' })
  @IsNotEmpty()
  @IsUUID()
  employeeId!: string;

  @ApiProperty({ description: 'Leave Type UUID' })
  @IsNotEmpty()
  @IsUUID()
  leaveTypeId!: string;

  @ApiProperty({ example: '2026-11-25' })
  @IsNotEmpty()
  @IsDateString()
  startDate!: string;

  @ApiProperty({ example: '2026-11-26' })
  @IsNotEmpty()
  @IsDateString()
  endDate!: string;

  @ApiProperty({ example: 2 })
  @Type(() => Number)
  @IsNumber()
  @Min(0.5)
  totalDays!: number;

  @ApiProperty({ example: 'Family function in hometown' })
  @IsNotEmpty()
  @IsString()
  reason!: string;
}

export class RejectLeaveRequestDto {
  @ApiProperty({ example: 'Critical project milestone deadline' })
  @IsNotEmpty()
  @IsString()
  rejectionReason!: string;
}
