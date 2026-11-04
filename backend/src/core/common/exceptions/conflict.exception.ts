import { HttpStatus } from '@nestjs/common';
import { DomainException } from './domain.exception';

export class ConflictException extends DomainException {
  constructor(message: string) {
    super({
      statusCode: HttpStatus.CONFLICT,
      code: 'CONFLICT',
      message,
    });
  }
}
