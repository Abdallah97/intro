import { CallHandler, ExecutionContext } from '@nestjs/common';
import { lastValueFrom, of } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { WrapResponseInterceptor } from './wrap-response.interceptor';

describe('WrapResponseInterceptor', () => {
  it('should wrap the response in a data property', async () => {
    const interceptor = new WrapResponseInterceptor();
    const context = {} as ExecutionContext;
    const next: CallHandler = {
      handle: () => of({ id: 1, name: 'Latte' }),
    };

    const result = await lastValueFrom(interceptor.intercept(context, next));

    expect(result).toEqual({ data: { id: 1, name: 'Latte' } });
  });
});
