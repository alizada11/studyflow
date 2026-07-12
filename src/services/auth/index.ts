import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';

import { AppError, err, ok, type Result } from '@lib';
import { SupabaseErrorParser, supabase } from '@lib/supabase';

export type AuthCredentials = {
  email: string;
  password: string;
};

export type AuthSessionResult = {
  session: Session | null;
  user: User | null;
};

export type AuthChangeHandler = (
  event: AuthChangeEvent,
  session: Session | null,
) => void;

const passwordResetRedirectUrl = Linking.createURL('/reset-password');

export const signUp = async ({
  email,
  password,
}: AuthCredentials): Promise<Result<AuthSessionResult>> => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    return err(SupabaseErrorParser.parse(error));
  }

  return ok({
    session: data.session,
    user: data.user,
  });
};

export const signIn = async ({
  email,
  password,
}: AuthCredentials): Promise<Result<AuthSessionResult>> => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return err(SupabaseErrorParser.parse(error));
  }

  return ok({
    session: data.session,
    user: data.user,
  });
};

export const signOut = async (): Promise<Result<null>> => {
  const { error } = await supabase.auth.signOut();

  if (error) {
    return err(SupabaseErrorParser.parse(error));
  }

  return ok(null);
};

export const resetPassword = async (email: string): Promise<Result<null>> => {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: passwordResetRedirectUrl,
  });

  if (error) {
    return err(SupabaseErrorParser.parse(error));
  }

  return ok(null);
};

export const updatePassword = async (
  password: string,
): Promise<Result<User>> => {
  const { data, error } = await supabase.auth.updateUser({ password });

  if (error) {
    return err(SupabaseErrorParser.parse(error));
  }

  if (!data.user) {
    return err(
      new AppError({
        code: 'AUTH',
        message: 'No authenticated user was found for password reset.',
      }),
    );
  }

  return ok(data.user);
};

export const exchangePasswordResetCode = async (
  code: string,
): Promise<Result<AuthSessionResult>> => {
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return err(SupabaseErrorParser.parse(error));
  }

  return ok({
    session: data.session,
    user: data.user,
  });
};

export const getCurrentUser = async (): Promise<Result<User | null>> => {
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    return err(SupabaseErrorParser.parse(error));
  }

  return ok(data.user);
};

export const getCurrentSession = async (): Promise<Result<Session | null>> => {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    return err(SupabaseErrorParser.parse(error));
  }

  return ok(data.session);
};

export const refreshSession = async (): Promise<Result<Session | null>> => {
  const { data, error } = await supabase.auth.refreshSession();

  if (error) {
    return err(SupabaseErrorParser.parse(error));
  }

  return ok(data.session);
};

export const listenAuthChanges = (handler: AuthChangeHandler) =>
  supabase.auth.onAuthStateChange(handler);
