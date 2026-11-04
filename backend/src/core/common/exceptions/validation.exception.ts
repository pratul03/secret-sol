import { HttpStatus } from '@nestjs/common';
import { DomainException } from './domain.exception';

export class ValidationException extends DomainException {
  constructor(errors: { field: string; message: string }[]) {
    super({
      statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
      code: 'VALIDATION_FAILED',
      message: 'Validation failed',
      errors,
    });
  }
}
