import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../lib/api';

const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status });

describe('the site open in two tabs', () => {
  beforeEach(() => {
    localStorage.setItem('access_token', 'old-access');
    localStorage.setItem('refresh_token', 'old-refresh');
  });

  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
    Reflect.deleteProperty(navigator, 'locks');
  });

  it('uses the sign-in another tab has just renewed', async () => {
    Object.defineProperty(navigator, 'locks', {
      configurable: true,
      value: {
        request: async (_name: string, run: () => Promise<boolean>) => {
          // The other tab held the lock first and finished.
          localStorage.setItem('access_token', 'new-access');
          localStorage.setItem('refresh_token', 'new-refresh');
          return run();
        },
      },
    });
    const calls: string[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init: RequestInit) => {
        calls.push(url);
        const auth = (init.headers as Record<string, string>).Authorization;
        return auth === 'Bearer new-access'
          ? reply(200, { ok: true })
          : reply(401, { detail: 'expired' });
      })
    );

    await expect(api.get('/auth/me')).resolves.toEqual({ ok: true });
    expect(calls.filter(url => url.endsWith('/auth/refresh'))).toHaveLength(0);
    expect(localStorage.getItem('refresh_token')).toBe('new-refresh');
  });

  it('still renews by itself when no other tab did', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init: RequestInit) => {
        if (url.endsWith('/auth/refresh')) {
          return reply(200, { access_token: 'mine', refresh_token: 'mine-r' });
        }
        const auth = (init.headers as Record<string, string>).Authorization;
        return auth === 'Bearer mine'
          ? reply(200, { ok: true })
          : reply(401, { detail: 'expired' });
      })
    );

    await expect(api.get('/auth/me')).resolves.toEqual({ ok: true });
    expect(localStorage.getItem('refresh_token')).toBe('mine-r');
  });
});
