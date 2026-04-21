import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import { authApi } from '@/api/auth';
import { ApiRequestError } from '@/api/http';
import type { SignInRequestDto, SignUpRequestDto, UserDto } from '@/types/auth-api';
import { clearAuthToken, getAuthToken, saveAuthToken } from '@/utils/secure-token';

export type AuthStatus = 'bootstrapping' | 'authenticated' | 'unauthenticated';

type AuthContextValue = {
  status: AuthStatus;
  user: UserDto | null;
  token: string | null;
  isSubmitting: boolean;
  errorMessage: string | null;
  signIn: (payload: SignInRequestDto) => Promise<void>;
  signUp: (payload: SignUpRequestDto) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
  clearError: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const resolveAuthErrorMessage = (error: unknown): string => {
  if (error instanceof ApiRequestError) {
    return error.message;
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return 'Something went wrong. Please try again.';
};

export function AuthProvider({ children }: PropsWithChildren) {
  const [status, setStatus] = useState<AuthStatus>('bootstrapping');
  const [user, setUser] = useState<UserDto | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const applyAuthenticatedState = useCallback((nextToken: string, nextUser: UserDto) => {
    setToken(nextToken);
    setUser(nextUser);
    setStatus('authenticated');
  }, []);

  const clearSessionState = useCallback(() => {
    setToken(null);
    setUser(null);
    setStatus('unauthenticated');
  }, []);

  const bootstrapSession = useCallback(async () => {
    setStatus('bootstrapping');

    const storedToken = await getAuthToken();
    if (!storedToken) {
      clearSessionState();
      return;
    }

    try {
      const response = await authApi.me(storedToken);
      applyAuthenticatedState(storedToken, response.user);
    } catch {
      await clearAuthToken();
      clearSessionState();
    }
  }, [applyAuthenticatedState, clearSessionState]);

  useEffect(() => {
    void bootstrapSession();
  }, [bootstrapSession]);

  const runAuthMutation = useCallback(
    async (request: () => Promise<{ token: string; user: UserDto }>) => {
      setIsSubmitting(true);
      setErrorMessage(null);

      try {
        const response = await request();
        await saveAuthToken(response.token);
        applyAuthenticatedState(response.token, response.user);
      } catch (error) {
        const message = resolveAuthErrorMessage(error);
        setErrorMessage(message);
        throw new Error(message);
      } finally {
        setIsSubmitting(false);
      }
    },
    [applyAuthenticatedState],
  );

  const signIn = useCallback(
    async (payload: SignInRequestDto) => {
      await runAuthMutation(() =>
        authApi.signIn({
          email: payload.email.trim().toLowerCase(),
          password: payload.password,
        }),
      );
    },
    [runAuthMutation],
  );

  const signUp = useCallback(
    async (payload: SignUpRequestDto) => {
      await runAuthMutation(() =>
        authApi.signUp({
          name: payload.name.trim(),
          email: payload.email.trim().toLowerCase(),
          password: payload.password,
        }),
      );
    },
    [runAuthMutation],
  );

  const refreshUser = useCallback(async () => {
    if (!token) {
      return;
    }

    try {
      const response = await authApi.me(token);
      setUser(response.user);
    } catch (error) {
      if (error instanceof ApiRequestError && error.statusCode === 401) {
        await clearAuthToken();
        clearSessionState();
        return;
      }

      setErrorMessage(resolveAuthErrorMessage(error));
    }
  }, [clearSessionState, token]);

  const signOut = useCallback(async () => {
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      if (token) {
        await authApi.logout(token);
      }
    } catch {
      // Ignore logout network errors because clearing local session is the source of truth.
    } finally {
      await clearAuthToken();
      clearSessionState();
      setIsSubmitting(false);
    }
  }, [clearSessionState, token]);

  const clearError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      token,
      isSubmitting,
      errorMessage,
      signIn,
      signUp,
      signOut,
      refreshUser,
      clearError,
    }),
    [clearError, errorMessage, isSubmitting, refreshUser, signIn, signOut, signUp, status, token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
}