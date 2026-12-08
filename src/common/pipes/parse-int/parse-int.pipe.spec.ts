import { ArgumentMetadata, BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { ParseIntPipe } from './parse-int.pipe';

describe('ParseIntPipe', () => {
  const pipe = new ParseIntPipe();
  const metadata: ArgumentMetadata = { type: 'param', data: 'id' };

  it('should transform a valid integer string into a number', () => {
    expect(pipe.transform('42', metadata)).toBe(42);
    expect(pipe.transform(' -7 ', metadata)).toBe(-7);
    expect(pipe.transform('0', metadata)).toBe(0);
  });

  it('should throw BadRequestException for non-integer strings', () => {
    expect(() => pipe.transform('abc', metadata)).toThrow(BadRequestException);
    expect(() => pipe.transform('12.5', metadata)).toThrow(BadRequestException);
    expect(() => pipe.transform('10abc', metadata)).toThrow(
      BadRequestException,
    );
    expect(() => pipe.transform('', metadata)).toThrow(BadRequestException);
  });
});
