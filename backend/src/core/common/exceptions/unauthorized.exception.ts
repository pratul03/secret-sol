import { HttpStatus } from '@nestjs/common';
import { DomainException } from './domain.exception';

export class UnauthorizedException extends DomainException {
  constructor(message = 'Unauthorized') {
    super({
      statusCode: HttpStatus.UNAUTHORIZED,
      code: 'UNAUTHORIZED',
      message,
    });
  }
}
