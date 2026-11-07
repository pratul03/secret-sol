import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateRoleDto {
  @ApiProperty({ description: 'Role name', example: 'Sales Manager' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiPropertyOptional({ description: 'Role description' })
  @IsString()
  @IsOptional()
  description?: string;
}

export class UpdateRoleDto {
  @ApiPropertyOptional({ description: 'Role name' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ description: 'Role description' })
  @IsString()
  @IsOptional()
  description?: string;
}

export class AssignPermissionDto {
  @ApiProperty({ description: 'Permission UUID' })
  @IsString()
  @IsNotEmpty()
  permissionId!: string;

  @ApiPropertyOptional({ description: 'Data scope', default: 'COMPANY', example: 'COMPANY' })
  @IsString()
  @IsOptional()
  dataScope?: string;
}

export class AssignRoleUserDto {
  @ApiProperty({ description: 'Role UUID to assign' })
  @IsString()
  @IsNotEmpty()
  roleId!: string;
}
