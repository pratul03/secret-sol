import { PartialType } from '@nestjs/swagger';
import { CreateCrmContactDto } from './create-contact.dto';

export class UpdateCrmContactDto extends PartialType(CreateCrmContactDto) {}
