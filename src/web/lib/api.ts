import type { ApiError, ApiSuccess } from '@/shared/contracts.js';

export class ApiRequestError extends Error {
  constructor(
    public status: number,
    public body: ApiError,
  ) {
    super(body.detail);
  }
}

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });
  if (!response.ok) {
    const body = (await response.json()) as ApiError;
    throw new ApiRequestError(response.status, body);
  }
  if (response.status === 204) return undefined as T;
  const body = (await response.json()) as ApiSuccess<T>;
  return body.data;
}

export function fieldError(error: unknown, field: string): string | undefined {
  return error instanceof ApiRequestError ? error.body.errors?.[field]?.[0] : undefined;
}
