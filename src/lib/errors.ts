/**
 * Shared application error primitives used by service and infrastructure layers.
 */
export type AppErrorCode =
  | 'UNKNOWN'
  | 'VALIDATION'
  | 'NETWORK'
  | 'AUTH'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'RATE_LIMITED'
  | 'SUPABASE'
  | 'CONFIGURATION';

export type AppErrorOptions = {
  code: AppErrorCode;
  message: string;
  cause?: unknown;
  metadata?: Record<string, unknown>;
};

export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly metadata?: Record<string, unknown>;

  constructor({ code, message, cause, metadata }: AppErrorOptions) {
    super(message, { cause });
    this.name = 'AppError';
    this.code = code;
    this.metadata = metadata;
  }
}

export const isAppError = (error: unknown): error is AppError =>
  error instanceof AppError;
