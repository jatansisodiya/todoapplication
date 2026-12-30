export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

export interface ApiRequestOptions<TBody = unknown> {
  endpoint: string;
  method?: HttpMethod;
  body?: TBody;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

export interface ApiError {
  status: number;
  message: string;
}

export interface ApiResponse<TData> {
  data: TData;
  status: number;
  ok: boolean;
}
