import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';

import { Verify } from '../app/pages/Verify';
import { api, ApiError } from '../lib/api';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.history.replaceState({}, '', '/');
});

const base = {
  verified: false,
  trust_score: 60,
  tier: 'unverified',
  subscription_active: false,
  checks_completed: 1,
};

it('uses the newest status when confirming fails after a payment', async () => {
  window.history.replaceState({}, '', '/app/verify?status=success');
  let asked = 0;
  vi.spyOn(api, 'get').mockImplementation(async (path: string) => {
    if (path === '/verify/status') {
      return { ...base, bot_shield_paid: asked++ > 0 };
    }
    throw new ApiError(404, 'none');
  });
  vi.spyOn(api, 'post').mockRejectedValue(
    new ApiError(409, 'Finish your profile first.')
  );
  render(
    <MemoryRouter initialEntries={['/app/verify?status=success']}>
      <Verify />
    </MemoryRouter>
  );
  await vi.waitFor(() => expect(asked).toBeGreaterThan(1));
  await vi.waitFor(() =>
    expect(document.body.textContent).toMatch(
      /payment (is|was) (confirmed|received)|paid/i
    )
  );
  expect(
    screen.queryByText('We are waiting for Square to confirm your payment.')
  ).toBeNull();
});

it('refreshes the member when the payment had already gone through', async () => {
  window.history.replaceState({}, '', '/app/verify?status=success');
  let asked = 0;
  const get = vi.spyOn(api, 'get').mockImplementation(async (path: string) => {
    if (path === '/verify/status') {
      return asked++ > 0
        ? { ...base, verified: true, bot_shield_paid: true, tier: 'verified' }
        : { ...base, bot_shield_paid: false };
    }
    throw new ApiError(404, 'none');
  });
  localStorage.setItem('access_token', 'a');
  vi.spyOn(api, 'post').mockRejectedValue(new ApiError(500, 'Server fault'));
  render(
    <MemoryRouter initialEntries={['/app/verify?status=success']}>
      <Verify />
    </MemoryRouter>
  );
  await vi.waitFor(() =>
    expect(get.mock.calls.some(([path]) => path === '/auth/me')).toBe(true)
  );
  expect(screen.queryByText('Server fault')).toBeNull();
});

it('says that the status did not load, and offers another try', async () => {
  let up = false;
  vi.spyOn(api, 'get').mockImplementation(async (path: string) => {
    if (path === '/verify/status' && up) {
      return { ...base, bot_shield_paid: false };
    }
    throw new ApiError(503, 'away');
  });
  render(
    <MemoryRouter initialEntries={['/app/verify']}>
      <Verify />
    </MemoryRouter>
  );
  const again = await screen.findByRole('button', { name: 'Try again' });
  up = true;
  again.click();
  await vi.waitFor(() =>
    expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull()
  );
});
