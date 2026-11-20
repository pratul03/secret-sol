import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class AskQuestionDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  question!: string;

  @IsString()
  @IsOptional()
  conversationId?: string;
}
