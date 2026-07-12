/**
 * Result type for service functions that should return explicit success/failure.
 */
import type { AppError } from './errors';

export type Result<T> =
  | {
      data: T;
      error: null;
      ok: true;
    }
  | {
      data: null;
      error: AppError;
      ok: false;
    };

export const ok = <T>(data: T): Result<T> => ({
  data,
  error: null,
  ok: true,
});

export const err = <T = never>(error: AppError): Result<T> => ({
  data: null,
  error,
  ok: false,
});
