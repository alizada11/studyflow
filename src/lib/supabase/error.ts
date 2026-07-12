/**
 * Converts Supabase and network errors into StudyFlow AppError instances.
 */
import type {
  AuthError,
  PostgrestError,
  StorageApiError,
} from '@supabase/supabase-js';

import { AppError, isAppError, type AppErrorCode } from '@lib/errors';

type SupabaseKnownError = AuthError | PostgrestError | StorageApiError;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const hasMessage = (value: unknown): value is { message: string } =>
  isRecord(value) && typeof value.message === 'string';

const hasStatus = (value: unknown): value is { status: number } =>
  isRecord(value) && typeof value.status === 'number';

const hasCode = (value: unknown): value is { code: string } =>
  isRecord(value) && typeof value.code === 'string';

const statusToCode = (status?: number): AppErrorCode => {
  if (status === 401) {
    return 'AUTH';
  }

  if (status === 403) {
    return 'FORBIDDEN';
  }

  if (status === 404) {
    return 'NOT_FOUND';
  }

  if (status === 409) {
    return 'CONFLICT';
  }

  if (status === 429) {
    return 'RATE_LIMITED';
  }

  return 'SUPABASE';
};

export const SupabaseErrorParser = {
  parse(error: unknown): AppError {
    if (isAppError(error)) {
      return error;
    }

    if (hasMessage(error)) {
      const status = hasStatus(error) ? error.status : undefined;
      const metadata: Record<string, unknown> = {};

      if (hasCode(error)) {
        metadata.supabaseCode = error.code;
      }

      if (status !== undefined) {
        metadata.status = status;
      }

      return new AppError({
        code: statusToCode(status),
        message: error.message,
        cause: error as SupabaseKnownError,
        metadata,
      });
    }

    return new AppError({
      code: 'UNKNOWN',
      message: 'An unexpected Supabase error occurred.',
      cause: error,
    });
  },
};
