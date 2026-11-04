import { HttpException } from '@nestjs/common';

export interface DomainExceptionOptions {
  statusCode: number;
  code: string;
  message: string;
  errors?: { field: string; message: string }[];
}

export class DomainException extends HttpException {
  public readonly code: string;
  public readonly errors?: { field: string; message: string }[];

  constructor(options: DomainExceptionOptions) {
    super(
      {
        statusCode: options.statusCode,
        code: options.code,
        message: options.message,
        errors: options.errors,
      },
      options.statusCode,
    );
    this.code = options.code;
    this.errors = options.errors;
  }
}
