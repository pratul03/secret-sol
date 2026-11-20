import { IsIn, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class AskFeedbackDto {
  @IsString()
  @IsNotEmpty()
  messageId!: string;

  @IsString()
  @IsIn(['THUMBS_UP', 'THUMBS_DOWN'])
  rating!: 'THUMBS_UP' | 'THUMBS_DOWN';

  @IsString()
  @IsOptional()
  @MaxLength(1000)
  comment?: string;
}
