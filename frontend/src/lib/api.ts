/**
 * Thin fetch wrapper for the AsurPay API.
 *
 * - Prefixes the configured base URL.
 * - Attaches the bearer token from storage when present.
 * - Normalises backend error payloads (`{ code, message }`) into {@link ApiError}.
 */

export const TOKEN_STORAGE_KEY = 'asurpay-token';

const BASE_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, '') ?? '';

export class ApiError extends Error {
  code: string;
  status: number;

  constructor(message: string, code: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  auth?: boolean;
  signal?: AbortSignal;
}

export async function apiRequest<T>(
  path: string,
  { method = 'GET', body, auth = true, signal }: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  if (auth) {
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch {
    throw new ApiError(
      'Could not reach the server. Please check your connection.',
      'network_error',
      0,
    );
  }

  if (response.status === 204) return undefined as T;

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      payload?.message ??
      payload?.detail?.message ??
      (typeof payload?.detail === 'string' ? payload.detail : null) ??
      'Something went wrong. Please try again.';
    const code = payload?.code ?? payload?.detail?.code ?? 'error';
    throw new ApiError(message, code, response.status);
  }

  return payload as T;
}
