import type { ApiRequestOptions, ApiResponse } from '../interfaces/ApiResponse';

const BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'https://localhost:7184/api'
).replace(/\/+$/, '');

interface ApiEnvelope<TData> {
  success: boolean;
  statusCode?: number;
  message?: string;
  data: TData;
  errors?: string[];
}

function isApiEnvelope<TData>(value: unknown): value is ApiEnvelope<TData> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'success' in value &&
    typeof (value as { success: unknown }).success === 'boolean' &&
    'data' in value
  );
}

export async function apiRequest<TResponse, TBody = unknown>({
  endpoint,
  method = 'GET',
  body,
  headers = {},
  signal,
}: ApiRequestOptions<TBody>): Promise<ApiResponse<TResponse>> {
  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${BASE_URL}${normalizedEndpoint}`;

  const config: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    signal,
  };

  if (body !== undefined && method !== 'GET') {
    config.body = JSON.stringify(body);
  }

  let response: Response;
  try {
    response = await fetch(url, config);
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw new Error(
      `Unable to reach the server (${url}). Please ensure the API is running and accessible.`
    );
  }

  if (!response.ok) {
    let errorMessage = `Request failed with status ${response.status} ${response.statusText}`;
    try {
      const errorText = await response.text();
      if (errorText) {
        try {
          const parsed = JSON.parse(errorText) as {
            message?: string;
            title?: string;
            errors?: string[];
          };
          errorMessage =
            parsed.message || parsed.title || parsed.errors?.[0] || errorText;
        } catch {
          errorMessage = errorText;
        }
      }
    } catch {
      // Keep default status error message
    }
    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return {
      data: undefined as TResponse,
      status: response.status,
      ok: response.ok,
    };
  }

  const text = await response.text();
  const parsed: unknown = text ? JSON.parse(text) : undefined;

  if (isApiEnvelope<TResponse>(parsed)) {
    if (!parsed.success) {
      throw new Error(parsed.message || parsed.errors?.[0] || 'Request failed.');
    }
    return {
      data: parsed.data,
      status: response.status,
      ok: response.ok,
    };
  }

  return {
    data: parsed as TResponse,
    status: response.status,
    ok: response.ok,
  };
}
