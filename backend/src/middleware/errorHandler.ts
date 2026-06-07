import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import type { ApiErrorResponse } from '../types/review.types.js';
import { config } from '../config/env.js';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: unknown,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function notFoundHandler(_req: Request, res: Response): void {
  const body: ApiErrorResponse = {
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'The requested endpoint does not exist',
    },
  };
  res.status(404).json(body);
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    const body: ApiErrorResponse = {
      success: false,
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
      },
    };
    res.status(err.statusCode).json(body);
    return;
  }

  if (err instanceof ZodError) {
    const body: ApiErrorResponse = {
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request validation failed',
        details: err.flatten().fieldErrors,
      },
    };
    res.status(400).json(body);
    return;
  }

  const message =
    err instanceof Error ? err.message : 'An unexpected error occurred';

  if (config.isDev) {
    console.error('[CodeGuard Error]', err);
  }

  const isAiError =
    message.includes('API error') ||
    message.includes('API key') ||
    message.includes('Empty response');

  const body: ApiErrorResponse = {
    success: false,
    error: {
      code: isAiError ? 'AI_SERVICE_ERROR' : 'INTERNAL_ERROR',
      message: isAiError
        ? 'AI service is unavailable. Check your API key configuration.'
        : config.isDev
          ? message
          : 'An internal server error occurred',
    },
  };

  res.status(isAiError ? 502 : 500).json(body);
}
