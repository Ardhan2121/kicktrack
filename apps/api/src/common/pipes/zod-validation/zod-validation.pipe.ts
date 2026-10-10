import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';
import type { ZodType } from 'zod';

@Injectable()
export class ZodValidationPipe implements PipeTransform {
  constructor(private readonly schema: ZodType) {}

  transform(value: unknown, _metadata: ArgumentMetadata): unknown {
    const parsed = this.schema.safeParse(value);
    if (parsed.success) return parsed.data;
    throw new BadRequestException({
      code: 'VALIDATION_ERROR',
      message: 'Data yang dikirim tidak valid.',
      details: parsed.error.issues.map((issue) => ({
        field:
          issue.path.length > 0 ? issue.path.join('.') : '(root)',
        message: issue.message,
      })),
    });
  }
}
