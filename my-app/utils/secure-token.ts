import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const AUTH_TOKEN_KEY = 'expense-tracker.auth-token';

const hasWebStorage = (): boolean => {
  return Platform.OS === 'web' && typeof globalThis.localStorage !== 'undefined';
};

export const saveAuthToken = async (token: string): Promise<void> => {
  if (hasWebStorage()) {
    globalThis.localStorage.setItem(AUTH_TOKEN_KEY, token);
    return;
  }

  await SecureStore.setItemAsync(AUTH_TOKEN_KEY, token);
};

export const getAuthToken = async (): Promise<string | null> => {
  if (hasWebStorage()) {
    return globalThis.localStorage.getItem(AUTH_TOKEN_KEY);
  }

  return SecureStore.getItemAsync(AUTH_TOKEN_KEY);
};

export const clearAuthToken = async (): Promise<void> => {
  if (hasWebStorage()) {
    globalThis.localStorage.removeItem(AUTH_TOKEN_KEY);
    return;
  }

  await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
};