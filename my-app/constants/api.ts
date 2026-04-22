import Constants from 'expo-constants';
import { Platform } from 'react-native';

const fallbackApiUrl = 'http://localhost:5000';

const getExpoHostName = (): string | null => {
  const hostUri = Constants.expoConfig?.hostUri;

  if (!hostUri) {
    return null;
  }

  const [host] = hostUri.split(':');
  return host && host.length > 0 ? host : null;
};

const replaceLocalhostForDevice = (value: string): string => {
  if (Platform.OS === 'web') {
    return value;
  }

  const expoHost = getExpoHostName();
  if (!expoHost) {
    return value;
  }

  return value
    .replace('://localhost', `://${expoHost}`)
    .replace('://127.0.0.1', `://${expoHost}`);
};

const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

const selectedUrl = configuredApiUrl && configuredApiUrl.length > 0 ? configuredApiUrl : fallbackApiUrl;

export const API_BASE_URL = replaceLocalhostForDevice(selectedUrl).replace(/\/+$/, '');