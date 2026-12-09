import 'reflect-metadata';
import { ExecutionContext } from '@nestjs/common';
import { ROUTE_ARGS_METADATA } from '@nestjs/common/constants';
import { describe, expect, it } from 'vitest';
import { Protocol } from './protocol.decorator';

function getParamDecoratorFactory(
  decorator: (...args: any[]) => ParameterDecorator,
  data?: unknown,
) {
  class TestController {
    test(@decorator(data) _value: unknown) {}
  }

  const metadata = Reflect.getMetadata(
    ROUTE_ARGS_METADATA,
    TestController,
    'test',
  );
  const key = Object.keys(metadata)[0];
  return metadata[key].factory;
}

describe('Protocol decorator', () => {
  const createContext = (protocol?: string): ExecutionContext =>
    ({
      switchToHttp: () => ({
        getRequest: () => ({ protocol }),
      }),
    }) as unknown as ExecutionContext;

  it('should return request.protocol when present', () => {
    const factory = getParamDecoratorFactory(Protocol);
    expect(factory(undefined, createContext('https'))).toBe('https');
    expect(factory(undefined, createContext('http'))).toBe('http');
  });

  it('should fall back to defaultValue when request.protocol is undefined', () => {
    const factory = getParamDecoratorFactory(Protocol, 'https');
    expect(factory('https', createContext(undefined))).toBe('https');
  });
});
