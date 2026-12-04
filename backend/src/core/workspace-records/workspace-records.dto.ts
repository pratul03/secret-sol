import { IsNotEmpty, IsObject, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateWorkspaceRecordDto {
  @IsString()
  @IsOptional()
  @MaxLength(40)
  code?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(160)
  title!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  owner!: string;

  @IsString()
  @IsOptional()
  @MaxLength(160)
  meta?: string;

  @IsString()
  @IsOptional()
  @MaxLength(40)
  status?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  notes?: string;

  @IsObject()
  @IsOptional()
  payload?: Record<string, unknown>;
}

export class UpdateWorkspaceRecordDto {
  @IsString()
  @IsOptional()
  @MaxLength(160)
  title?: string;

  @IsString()
  @IsOptional()
  @MaxLength(120)
  owner?: string;

  @IsString()
  @IsOptional()
  @MaxLength(160)
  meta?: string;

  @IsString()
  @IsOptional()
  @MaxLength(40)
  status?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  notes?: string;

  @IsObject()
  @IsOptional()
  payload?: Record<string, unknown>;
}
