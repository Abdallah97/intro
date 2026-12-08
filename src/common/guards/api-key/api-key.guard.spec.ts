import { ExecutionContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { describe, expect, it, vi } from 'vitest';
import { IS_PUBLIC_KEY } from '../../decorators/public.decorator';
import { ApiKeyGuard } from './api-key.guard';

describe('ApiKeyGuard', () => {
  const createExecutionContext = (authHeader?: string): ExecutionContext =>
    ({
      getHandler: vi.fn(),
      switchToHttp: () => ({
        getRequest: () => ({
          header: (name: string) =>
            name.toLowerCase() === 'authorization' ? authHeader : undefined,
        }),
      }),
    }) as unknown as ExecutionContext;

  it('should skip API key check and return true when @Public() is applied on method level', () => {
    const reflector = {
      get: vi.fn().mockReturnValue(true),
    } as unknown as Reflector;
    const configService = {
      get: vi.fn(),
    } as unknown as ConfigService;

    const guard = new ApiKeyGuard(reflector, configService);
    const context = createExecutionContext();

    expect(guard.canActivate(context)).toBe(true);
    expect(reflector.get).toHaveBeenCalledWith(
      IS_PUBLIC_KEY,
      context.getHandler(),
    );
    expect(configService.get).not.toHaveBeenCalled();
  });

  it('should return true when Authorization header matches API_KEY from ConfigService', () => {
    const reflector = {
      get: vi.fn().mockReturnValue(false),
    } as unknown as Reflector;
    const configService = {
      get: vi.fn().mockReturnValue('secret-api-key'),
    } as unknown as ConfigService;

    const guard = new ApiKeyGuard(reflector, configService);
    const context = createExecutionContext('secret-api-key');

    expect(guard.canActivate(context)).toBe(true);
    expect(configService.get).toHaveBeenCalledWith('API_KEY');
  });

  it('should return false when Authorization header does not match API_KEY', () => {
    const reflector = {
      get: vi.fn().mockReturnValue(undefined),
    } as unknown as Reflector;
    const configService = {
      get: vi.fn().mockReturnValue('secret-api-key'),
    } as unknown as ConfigService;

    const guard = new ApiKeyGuard(reflector, configService);
    const context = createExecutionContext('wrong-key');

    expect(guard.canActivate(context)).toBe(false);
  });

  it('should return false when API_KEY is not configured even if Authorization header is missing', () => {
    const reflector = {
      get: vi.fn().mockReturnValue(undefined),
    } as unknown as Reflector;
    const configService = {
      get: vi.fn().mockReturnValue(undefined),
    } as unknown as ConfigService;

    const guard = new ApiKeyGuard(reflector, configService);
    const context = createExecutionContext(undefined);

    expect(guard.canActivate(context)).toBe(false);
  });
});
