import { HttpStatus } from '@nestjs/common';
import { DomainException } from './domain.exception';

export class NotFoundException extends DomainException {
  constructor(resource: string, id?: string) {
    super({
      statusCode: HttpStatus.NOT_FOUND,
      code: 'NOT_FOUND',
      message: id ? `${resource} with id '${id}' not found` : `${resource} not found`,
    });
  }
}
