import { HttpStatus } from '@nestjs/common';
import { DomainException } from './domain.exception';

export class ForbiddenDomainException extends DomainException {
  constructor(message = 'You do not have permission to perform this action') {
    super({
      statusCode: HttpStatus.FORBIDDEN,
      code: 'FORBIDDEN',
      message,
    });
  }
}
