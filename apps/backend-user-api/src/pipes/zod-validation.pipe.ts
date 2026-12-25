import { BadRequestException, type PipeTransform } from '@nestjs/common'
import type { ZodType } from 'zod'

export class ZodValidationPipe<T> implements PipeTransform<unknown, T> {
  constructor(private readonly schema: ZodType<T>) {}

  transform(value: unknown): T {
    const result = this.schema.safeParse(value)

    if (!result.success) {
      const messages = result.error.issues.map(({ path, message }) =>
        path.length ? `${path.join('.')}: ${message}` : message,
      )
      throw new BadRequestException(messages)
    }

    return result.data
  }
}
