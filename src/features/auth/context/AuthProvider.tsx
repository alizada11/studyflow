import type { Session, User } from '@supabase/supabase-js';
import { router } from 'expo-router';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import { AppError } from '@lib';
import {
  getCurrentSession,
  listenAuthChanges,
  refreshSession as refreshSupabaseSession,
  signOut as signOutFromSupabase,
} from '@services/auth';

type AuthContextValue = {
  error: AppError | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  refreshSession: () => Promise<void>;
  session: Session | null;
  signOut: () => Promise<void>;
  user: User | null;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<AppError | null>(null);

  useEffect(() => {
    let isMounted = true;

    void getCurrentSession().then((result) => {
      if (!isMounted) {
        return;
      }

      if (!result.ok) {
        setError(result.error);
        setSession(null);
        setIsLoading(false);
        return;
      }

      setSession(result.data);
      setIsLoading(false);
    });

    const {
      data: { subscription },
    } = listenAuthChanges((_event, nextSession) => {
      setSession(nextSession);
      setIsLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const refreshSession = useCallback(async () => {
    setError(null);

    const result = await refreshSupabaseSession();

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setSession(result.data);
  }, []);

  const signOut = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    const result = await signOutFromSupabase();

    if (!result.ok) {
      setError(result.error);
      setIsLoading(false);
      return;
    }

    setSession(null);
    setIsLoading(false);
    router.replace('/(auth)/welcome');
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      error,
      isAuthenticated: Boolean(session?.user),
      isLoading,
      refreshSession,
      session,
      signOut,
      user: session?.user ?? null,
    }),
    [error, isLoading, refreshSession, session, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new AppError({
      code: 'CONFIGURATION',
      message: 'useAuth must be used inside AuthProvider.',
    });
  }

  return context;
};
