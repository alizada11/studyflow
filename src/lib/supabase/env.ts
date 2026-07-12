/**
 * Validates Supabase Expo public environment variables at module load.
 */
import { z } from 'zod';

import { AppError } from '@lib/errors';

const supabaseEnvSchema = z.object({
  EXPO_PUBLIC_SUPABASE_URL: z.string().url(),
  EXPO_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).optional(),
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1).optional(),
});

const parsedEnv = supabaseEnvSchema.safeParse({
  EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL,
  EXPO_PUBLIC_SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
    process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
});

if (!parsedEnv.success) {
  throw new AppError({
    code: 'CONFIGURATION',
    message:
      'Missing or invalid Supabase environment variables. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY.',
    cause: parsedEnv.error,
  });
}

const publishableKey =
  parsedEnv.data.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  parsedEnv.data.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!publishableKey) {
  throw new AppError({
    code: 'CONFIGURATION',
    message: 'Missing Supabase key. Set EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY.',
  });
}

export const supabaseEnv = {
  url: parsedEnv.data.EXPO_PUBLIC_SUPABASE_URL,
  publishableKey,
} as const;
