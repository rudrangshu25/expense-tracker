import { API_BASE_URL } from '@/constants/api';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

type RequestJsonOptions = {
  method?: HttpMethod;
  body?: unknown;
  token?: string;
  headers?: Record<string, string>;
};

export class ApiRequestError extends Error {
  public readonly statusCode: number;
  public readonly details: unknown;
  public readonly isNetworkError: boolean;

  constructor(message: string, statusCode: number, details: unknown, isNetworkError = false) {
    super(message);
    this.name = 'ApiRequestError';
    this.statusCode = statusCode;
    this.details = details;
    this.isNetworkError = isNetworkError;
  }
}

const normalizePath = (path: string): string => {
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }

  if (path.startsWith('/')) {
    return `${API_BASE_URL}${path}`;
  }

  return `${API_BASE_URL}/${path}`;
};

const parsePayload = (payloadText: string): unknown => {
  if (!payloadText) {
    return null;
  }

  try {
    return JSON.parse(payloadText);
  } catch {
    return payloadText;
  }
};

const getPayloadMessage = (payload: unknown): string | null => {
  if (typeof payload === 'string' && payload.trim().length > 0) {
    return payload;
  }

  if (payload && typeof payload === 'object' && 'message' in payload) {
    const message = (payload as { message?: unknown }).message;
    if (typeof message === 'string' && message.trim().length > 0) {
      return message;
    }
  }

  return null;
};

export const requestJson = async <TResponse>(
  path: string,
  options: RequestJsonOptions = {},
): Promise<TResponse> => {
  const method = options.method ?? 'GET';
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(options.headers ?? {}),
  };

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  try {
    const response = await fetch(normalizePath(path), {
      method,
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });

    const payload = parsePayload(await response.text());

    if (!response.ok) {
      const message = getPayloadMessage(payload) ?? `Request failed with status ${response.status}`;
      throw new ApiRequestError(message, response.status, payload);
    }

    return (payload ?? {}) as TResponse;
  } catch (error: unknown) {
    if (error instanceof ApiRequestError) {
      throw error;
    }

    throw new ApiRequestError(
      'Unable to connect to the server. Check your internet and API URL.',
      0,
      error,
      true,
    );
  }
};