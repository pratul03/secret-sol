import { ArgumentMetadata, Injectable, PipeTransform } from '@nestjs/common';
import { Schema, zg } from 'zgod-schema';
import { ValidationException } from '../exceptions/validation.exception';

@Injectable()
export class ZgodValidationPipe implements PipeTransform {
  constructor(private readonly schema: Schema<unknown>) {}

  transform(value: unknown, _metadata: ArgumentMetadata): unknown {
    const result = this.schema.safeParse(value);
    if (!result.success) {
      const errors = result.issues.map((e) => ({
        field: zg.formatPath(e.path),
        message: e.message,
      }));
      throw new ValidationException(errors);
    }
    return result.data;
  }
}

// Backward-compatible alias
export const ZodValidationPipe = ZgodValidationPipe;
