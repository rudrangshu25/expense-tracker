export type ThemePreference = 'system' | 'light' | 'dark';

export type UserSettingsDto = {
  settingId: string;
  userId: string;
  currency: string;
  notifications: {
    enabled: boolean;
    budgetAlerts: boolean;
    weeklySummary: boolean;
    reminders: boolean;
    pushEnabled: boolean;
  };
  security: {
    biometricLock: boolean;
  };
  theme: ThemePreference | null;
  createdAt: string;
  updatedAt: string;
};

export type GetUserSettingsResponseDto = {
  settings: UserSettingsDto;
};

export type UpdateUserSettingsRequestDto = {
  currency?: string;
  theme?: ThemePreference | null;
  notifications?: {
    enabled?: boolean;
    budgetAlerts?: boolean;
    weeklySummary?: boolean;
    reminders?: boolean;
    pushEnabled?: boolean;
  };
  security?: {
    biometricLock?: boolean;
  };
};