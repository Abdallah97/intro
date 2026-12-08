import {
  CallHandler,
  ExecutionContext,
  RequestTimeoutException,
} from '@nestjs/common';
import { Observable, delay, lastValueFrom, of, throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TimeoutInterceptor } from './timeout.interceptor';

describe('TimeoutInterceptor', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should pass through response before timeout', async () => {
    const interceptor = new TimeoutInterceptor();
    const context = {} as ExecutionContext;
    const next: CallHandler = {
      handle: () => of('ok'),
    };

    const result = await lastValueFrom(interceptor.intercept(context, next));

    expect(result).toBe('ok');
  });

  it('should throw RequestTimeoutException when request exceeds timeout', async () => {
    const interceptor = new TimeoutInterceptor();
    const context = {} as ExecutionContext;
    const next: CallHandler = {
      handle: () => of('late').pipe(delay(5000)),
    };

    const resultPromise = lastValueFrom(interceptor.intercept(context, next));
    const assertion = expect(resultPromise).rejects.toThrow(
      RequestTimeoutException,
    );

    await vi.advanceTimersByTimeAsync(3000);
    await assertion;
  });

  it('should rethrow non-timeout errors unchanged', async () => {
    const interceptor = new TimeoutInterceptor();
    const context = {} as ExecutionContext;
    const error = new Error('boom');
    const next: CallHandler = {
      handle: (): Observable<never> => throwError(() => error),
    };

    await expect(
      lastValueFrom(interceptor.intercept(context, next)),
    ).rejects.toThrow('boom');
  });
});
