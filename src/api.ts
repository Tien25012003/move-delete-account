/**
 * Minimal client for the Move backend.
 *
 * Mirrors the envelope that MOVE-app-v2 expects (src/apis/api.ts):
 *   { status: boolean; message?: string; data: T }
 * A falsy `status` is an error even when the HTTP status is 200.
 */

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'https://move-backend-prod.onrender.com/api/v1';

export type ApiUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatarURL: string | null;
};

export type LoginResult = {
  accessToken: string;
  refreshToken: string;
  user: ApiUser;
};

export class ApiError extends Error {
  readonly httpStatus?: number;

  constructor(message: string, httpStatus?: number) {
    super(message);
    this.name = 'ApiError';
    this.httpStatus = httpStatus;
  }
}

async function request<T>(
  path: string,
  init: { method: string; body?: unknown; accessToken?: string },
): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };

  if (init.accessToken) {
    headers.Authorization = `Bearer ${init.accessToken}`;
  }

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: init.method,
      headers,
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
  } catch {
    throw new ApiError(
      'Could not reach the Move server. Check your internet connection and try again.',
    );
  }

  let payload: { status?: boolean; message?: string; error?: string; data?: T } | null = null;

  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || !payload?.status) {
    const message =
      payload?.message ??
      payload?.error ??
      (response.status === 401 || response.status === 403
        ? 'Incorrect email or password.'
        : `Request failed (${response.status}).`);

    throw new ApiError(message, response.status);
  }

  return payload.data as T;
}

/** POST /login — verifies the credentials and returns a short-lived access token. */
export function login(email: string, password: string): Promise<LoginResult> {
  return request<LoginResult>('/login', {
    method: 'POST',
    body: { email: email.trim().toLowerCase(), password },
  });
}

/** POST /users/delete-my-account — permanently deletes the authenticated account. */
export function deleteMyAccount(accessToken: string): Promise<void> {
  return request<void>('/users/delete-my-account', { method: 'POST', accessToken });
}

/** POST /logout — best-effort token revocation. Failures are ignored by the caller. */
export function logout(accessToken: string, refreshToken: string): Promise<void> {
  return request<void>('/logout', {
    method: 'POST',
    accessToken,
    body: { accessToken, refreshToken },
  });
}
