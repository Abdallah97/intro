import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';

@Injectable()
export class ParseIntPipe implements PipeTransform<string, number> {
  transform(value: string, _metadata: ArgumentMetadata): number {
    const trimmed = typeof value === 'string' ? value.trim() : '';
    if (!/^-?\d+$/.test(trimmed)) {
      throw new BadRequestException(
        `Validation failed. "${value}" is not an integer.`,
      );
    }

    const parsed = Number.parseInt(trimmed, 10);
    if (!Number.isSafeInteger(parsed)) {
      throw new BadRequestException(
        `Validation failed. "${value}" is out of safe integer range.`,
      );
    }

    return parsed;
  }
}
