import type { GetUserSettingsResponseDto, UpdateUserSettingsRequestDto } from '@/types/settings-api';

import { requestJson } from './http';

export const settingsApi = {
  get: (token: string): Promise<GetUserSettingsResponseDto> => {
    return requestJson<GetUserSettingsResponseDto>('/api/settings', {
      method: 'GET',
      token,
    });
  },

  update: (token: string, payload: UpdateUserSettingsRequestDto): Promise<GetUserSettingsResponseDto> => {
    return requestJson<GetUserSettingsResponseDto>('/api/settings', {
      method: 'PATCH',
      token,
      body: payload,
    });
  },
};