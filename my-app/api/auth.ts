import type {
  AuthResponseDto,
  LogoutResponseDto,
  MeResponseDto,
  SessionResponseDto,
  SignInRequestDto,
  SignUpRequestDto,
} from '@/types/auth-api';

import { requestJson } from './http';

export const authApi = {
  signIn: (payload: SignInRequestDto): Promise<AuthResponseDto> => {
    return requestJson<AuthResponseDto>('/api/auth/signin', {
      method: 'POST',
      body: payload,
    });
  },

  signUp: (payload: SignUpRequestDto): Promise<AuthResponseDto> => {
    return requestJson<AuthResponseDto>('/api/auth/signup', {
      method: 'POST',
      body: payload,
    });
  },

  me: (token: string): Promise<MeResponseDto> => {
    return requestJson<MeResponseDto>('/api/auth/me', {
      method: 'GET',
      token,
    });
  },

  logout: (token: string): Promise<LogoutResponseDto> => {
    return requestJson<LogoutResponseDto>('/api/auth/logout', {
      method: 'POST',
      token,
    });
  },

  session: (token: string): Promise<SessionResponseDto> => {
    return requestJson<SessionResponseDto>('/api/auth/session', {
      method: 'GET',
      token,
    });
  },
};