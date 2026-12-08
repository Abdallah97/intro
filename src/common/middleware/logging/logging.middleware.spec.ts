import { EventEmitter } from 'node:events';
import { NextFunction, Request, Response } from 'express';
import { describe, expect, it, vi } from 'vitest';
import { LoggingMiddleware } from './logging.middleware';

describe('LoggingMiddleware', () => {
  it('should call next() and log request timing on response finish', () => {
    const middleware = new LoggingMiddleware();
    const req = {
      method: 'GET',
      originalUrl: '/coffes',
    } as Request;
    const res = Object.assign(new EventEmitter(), {
      statusCode: 200,
    }) as unknown as Response;
    const next = vi.fn() as unknown as NextFunction;
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    middleware.use(req, res, next);
    expect(next).toHaveBeenCalledOnce();

    (res as unknown as EventEmitter).emit('finish');
    expect(logSpy).toHaveBeenCalledWith(
      expect.stringMatching(/^GET \/coffes 200 - \d+ms$/),
    );

    logSpy.mockRestore();
  });
});
