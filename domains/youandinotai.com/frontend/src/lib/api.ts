/**
 * API client with JWT auth for the YouAndiNotAi backend.
 */

const PUBLIC_API_BASE = 'https://api.youandinotai.com/api/v1';
const PUBLIC_APP_HOSTS = new Set(['youandinotai.com', 'www.youandinotai.com']);

const API_BASE =
  import.meta.env.VITE_API_URL ||
  (PUBLIC_APP_HOSTS.has(window.location.hostname)
    ? PUBLIC_API_BASE
    : '/api/v1');

class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}

// A 401 from these is about what was typed, not about an old session.
const CREDENTIAL_PATHS = [
  '/auth/login',
  '/auth/google',
  '/auth/beta-access',
  '/auth/register',
  '/auth/reset-password',
];

async function errorFrom(res: Response): Promise<ApiError> {
  const body = await res.json().catch(() => ({ detail: res.statusText }));
  const message =
    typeof body.detail === 'string'
      ? body.detail
      : body.message || res.statusText;
  return new ApiError(res.status, message);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const accessToken = localStorage.getItem('access_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (
    res.status === 401 &&
    !CREDENTIAL_PATHS.some(credential => path.startsWith(credential))
  ) {
    // Try refresh
    const refreshed = await tryRefresh(accessToken);
    if (refreshed) {
      headers['Authorization'] = `Bearer ${localStorage.getItem(
        'access_token'
      )}`;
      const retry = await fetch(`${API_BASE}${path}`, { ...options, headers });
      if (!retry.ok) throw await errorFrom(retry);
      return retry.json();
    }
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    // Only member pages need a sign-in; a public page stays open.
    if (window.location.pathname.startsWith('/app')) {
      const next = encodeURIComponent(
        `${window.location.pathname}${window.location.search}`
      );
      window.location.href = `/login?next=${next}`;
    }
    throw new ApiError(401, 'Session expired');
  }

  if (!res.ok) {
    throw await errorFrom(res);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

let refreshInFlight: Promise<boolean> | null = null;

async function performRefresh(): Promise<boolean> {
  const refreshToken = localStorage.getItem('refresh_token');
  if (!refreshToken) return false;

  // Only a refusal ends the session. A busy or unreachable server does not.
  const res = await fetch(`${API_BASE}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });
  if (res.status === 429 || res.status >= 500) throw await errorFrom(res);
  if (!res.ok) return false;
  const data = await res.json();
  localStorage.setItem('access_token', data.access_token);
  localStorage.setItem('refresh_token', data.refresh_token);
  return true;
}

// Tabs share one sign-in, and each refresh token works once. So one tab renews
// at a time, and a tab that waited uses what the other one was given.
async function refreshOnceAcrossTabs(
  refusedToken: string | null
): Promise<boolean> {
  const run = async () => {
    const current = localStorage.getItem('access_token');
    if (current && current !== refusedToken) return true;
    return performRefresh();
  };
  return navigator.locks
    ? await navigator.locks.request('session-refresh', run)
    : run();
}

async function tryRefresh(refusedToken: string | null): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = refreshOnceAcrossTabs(refusedToken).finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    }),
  put: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};

export { ApiError };
