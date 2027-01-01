import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { SwipeCard } from '../app/components/SwipeCard';
import { Events } from '../app/pages/Events';
import { Verify } from '../app/pages/Verify';
import DataPrivacyDashboard from '../components/DataPrivacyDashboard';
import { api } from '../lib/api';

const read = (...parts: string[]) =>
  readFileSync(resolve(process.cwd(), 'src', ...parts), 'utf8').replace(
    /\s+/g,
    ' '
  );

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('pages describe what the product does', () => {
  it('Events says plans are seen by other members and promises no private tools', async () => {
    vi.spyOn(api, 'get').mockResolvedValue([]);
    // MemoryRouter: the Events page now carries the phone fallback link to
    // /app/volunteer, and react-router links need a router context.
    render(
      <MemoryRouter>
        <Events />
      </MemoryRouter>
    );
    expect(await screen.findByText(/no events yet/i)).toBeTruthy();
    expect(screen.getAllByText(/other members can see/i).length).toBeTruthy();
    const text = document.body.textContent || '';
    expect(text).not.toMatch(/check-in|private reminder|chat flow is stable/i);
    fireEvent.click(screen.getByRole('button', { name: /create plan/i }));
    expect(screen.queryByPlaceholderText(/safety context/i)).toBeNull();
    expect(screen.getByText(/do not write a home address/i)).toBeTruthy();
  });

  it('a profile with no answer shows none', () => {
    const profile = {
      user_id: 'u1',
      display_name: 'Sam',
      age: 30,
      bio: '',
      photos: [],
      interests: [],
      verified: true,
    } as any;
    render(
      <MemoryRouter>
        <SwipeCard profile={profile} isTop onSwipe={() => {}} />
      </MemoryRouter>
    );
    expect(screen.queryByText(/profile answer/i)).toBeNull();
    expect(screen.queryByText(/here for real conversation/i)).toBeNull();
  });

  it('Create, the video lobby and the home page claim nothing that is missing', () => {
    expect(read('app', 'pages', 'CreateStudio.tsx')).not.toMatch(
      /upload profile photos|safety checks|manage photos/i
    );
    expect(read('app', 'pages', 'VideoLobby.tsx')).not.toMatch(/Daily\.co/);
    expect(read('App.tsx')).not.toMatch(
      /One-tap block and report controls across/
    );
  });
});

describe('a signed-out visitor', () => {
  const expired = () =>
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('{}', { status: 401 }))
    );
  const at = (pathname: string) => {
    const place = { pathname, search: '', href: '' };
    vi.stubGlobal('location', place);
    return place;
  };

  it('stays on a public page', async () => {
    expired();
    const place = at('/support');
    await expect(api.get('/auth/me')).rejects.toThrow(/session expired/i);
    expect(place.href).toBe('');
  });

  it('goes to sign in from a member page', async () => {
    expired();
    const place = at('/app/inbox');
    await expect(api.get('/auth/me')).rejects.toThrow(/session expired/i);
    expect(place.href).toBe('/login?next=%2Fapp%2Finbox');
  });
});

describe('the timed question', () => {
  it('keeps its full time when the clock on the device is wrong', async () => {
    vi.useFakeTimers();
    // Ten minutes ahead of the server.
    vi.setSystemTime(new Date('2026-11-20T12:10:00Z'));
    vi.spyOn(api, 'get').mockResolvedValue({
      verified: false,
      trust_score: 0,
      tier: 'unverified',
      bot_shield_paid: true,
      subscription_active: false,
      checks_completed: 0,
    });
    vi.spyOn(api, 'post').mockResolvedValue({
      challenge_id: 'c1',
      challenge_type: 'liveness_math',
      question: 'What is 14 + 5?',
      issued_at: '2026-11-20T12:00:00Z',
      expires_at: '2026-11-20T12:05:00Z',
    });
    render(
      <MemoryRouter initialEntries={['/app/verify']}>
        <Verify />
      </MemoryRouter>
    );
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    await act(async () => {
      screen.getByRole('button', { name: /start verification/i }).click();
      await vi.advanceTimersByTimeAsync(5000);
    });
    expect(screen.queryByText('What is 14 + 5?')).not.toBeNull();
  });
});

describe('a deletion request', () => {
  it('can be taken back on the page', async () => {
    let waiting = true;
    vi.spyOn(api, 'get').mockImplementation(async (path: string) =>
      path === '/privacy/my-data'
        ? {
            user_id: 'u1',
            email: 'a@example.com',
            display_name: 'A',
            created_at: null,
            profile: null,
            message_count: 0,
            match_count: 0,
            photos_count: 0,
            pending_requests: waiting
              ? [
                  {
                    action: 'delete_requested',
                    status: 'pending',
                    requested_at: '2026-12-01T00:00:00Z',
                    scheduled_for: '2026-12-31T00:00:00Z',
                  },
                ]
              : [],
          }
        : ([] as any)
    );
    const post = vi.spyOn(api, 'post').mockImplementation(async () => {
      waiting = false;
      return { status: 'cancelled', scheduled_for: null } as any;
    });
    render(
      <MemoryRouter>
        <DataPrivacyDashboard />
      </MemoryRouter>
    );
    fireEvent.click(
      await screen.findByRole('button', { name: /keep my account/i })
    );
    await waitFor(() =>
      expect(post).toHaveBeenCalledWith('/privacy/delete/cancel')
    );
    expect(await screen.findByText(/your account stays/i)).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: /keep my account/i })
    ).toBeNull();
  });
});
