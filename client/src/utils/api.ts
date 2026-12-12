/// <reference types="vite/client" />
const RAW_BASE = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/+$/, '');

/**
 * Resolves an API path like `/api/v1/auth/me` against `VITE_API_BASE_URL`.
 * Preserves relative `/api/v1/...` paths in single-origin/dev mode and
 * rewrites to the remote API origin when `VITE_API_BASE_URL` is a full URL.
 */
export function apiUrl(path: string): string {
  if (RAW_BASE === '/api/v1') {
    return path;
  }
  const suffix = path.startsWith('/api/v1') ? path.slice('/api/v1'.length) : path;
  return `${RAW_BASE}${suffix}`;
}

/**
 * Wrapper around `fetch` that resolves API URLs and always includes session cookies.
 */
export function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  return fetch(apiUrl(path), {
    credentials: 'include',
    ...init,
  });
}
