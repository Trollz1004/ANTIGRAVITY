import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import { Verify } from './Verify';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { goToCheckout } from '../../lib/checkoutSession';

vi.mock('../../lib/api', async () => {
  const actual =
    await vi.importActual<typeof import('../../lib/api')>('../../lib/api');
  return {
    ...actual,
    api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
  };
});

vi.mock('../../lib/checkoutSession', async () => {
  const actual = await vi.importActual<
    typeof import('../../lib/checkoutSession')
  >('../../lib/checkoutSession');
  return { ...actual, goToCheckout: vi.fn() };
});

const UNPAID_STATUS = {
  verified: false,
  trust_score: 20,
  tier: 'unverified',
  bot_shield_paid: false,
  subscription_active: false,
  checks_completed: 0,
};

const FAKE_MEMBER = {
  user_id: 'user-fake-checkout',
  email: 'fake.member@youandinotai-test.com',
  display_name: 'Fake Member',
  bot_shield_verified: false,
  subscription_tier: null,
  subscription_active: false,
  has_profile: true,
  adult_verified: true,
};

async function answerQuestion(
  getByRole: (role: string, options?: object) => HTMLElement,
  getByPlaceholderText: (text: string) => HTMLElement
) {
  await act(async () => {
    getByRole('button', { name: /Start Verification/i }).click();
    await vi.advanceTimersByTimeAsync(0);
  });
  fireEvent.change(getByPlaceholderText('Your answer'), {
    target: { value: '19' },
  });
  await act(async () => {
    await vi.advanceTimersByTimeAsync(3000);
  });
  await act(async () => {
    getByRole('button', { name: 'Submit' }).click();
    await vi.advanceTimersByTimeAsync(0);
  });
}

describe('Verify, $1 checkout', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    localStorage.setItem('access_token', 'tok-fake-member');
    window.history.replaceState({}, '', '/app/verify');
    window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
    useAuth.setState({ user: { ...FAKE_MEMBER }, loading: false });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('locks the pay button on the first click with aria-busy and a plain label, and goes to Square once', async () => {
    vi.useFakeTimers();
    vi.mocked(api.get).mockImplementation(async (path: string) => {
      if (path === '/verify/status') return UNPAID_STATUS;
      if (path === '/verify/refund-status') return { available: false };
      throw new Error(`Unexpected GET ${path}`);
    });
    vi.mocked(api.post).mockImplementation(async (path: string) => {
      if (path === '/verify/challenge') {
        return {
          challenge_id: 'chal-fake-1',
          challenge_type: 'liveness_math',
          question: 'What is 12 + 7?',
          issued_at: '2026-12-04T12:00:00Z',
          expires_at: '2026-12-04T12:05:00Z',
        };
      }
      if (path === '/verify/submit') {
        return {
          passed: true,
          trust_score: 60,
          message:
            'Liveness verified! Complete the $1 Bot-Shield payment to earn your badge.',
          checkout_url: 'https://square.link/u/fake-bot-shield',
        };
      }
      throw new Error(`Unexpected POST ${path}`);
    });

    const { getByRole, getByPlaceholderText } = render(
      <MemoryRouter initialEntries={['/app/verify']}>
        <Verify />
      </MemoryRouter>
    );
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    await answerQuestion(getByRole, getByPlaceholderText);

    expect(api.post).toHaveBeenCalledWith(
      '/verify/submit',
      expect.objectContaining({
        challenge_id: 'chal-fake-1',
        answer: '19',
        checkout_key: expect.stringMatching(/^[A-Za-z0-9-]{16,64}$/),
      })
    );

    const payButton = getByRole('button', { name: 'Pay $1 Bot-Shield' });
    await act(async () => {
      payButton.click();
      payButton.click();
    });

    const locked = getByRole('button', {
      name: 'Opening secure Square checkout…',
    }) as HTMLButtonElement;
    expect(locked.disabled).toBe(true);
    expect(locked.getAttribute('aria-busy')).toBe('true');
    expect(goToCheckout).toHaveBeenCalledTimes(1);
    expect(goToCheckout).toHaveBeenCalledWith(
      'https://square.link/u/fake-bot-shield'
    );
  });

  it('after Square confirms the $1, shows the success screen with what was paid, what it unlocks and what comes next', async () => {
    window.history.replaceState(
      {},
      '',
      '/app/verify?status=success&checkoutId=L1&orderId=ORDER1&transactionId=ORDER1'
    );
    sessionStorage.setItem(
      'yai.checkout.bot_shield',
      'key-before-payment-0001'
    );
    let confirmed = false;
    vi.mocked(api.get).mockImplementation(async (path: string) => {
      if (path === '/verify/status') {
        return confirmed
          ? {
              ...UNPAID_STATUS,
              verified: true,
              tier: 'gold',
              bot_shield_paid: true,
              trust_score: 60,
            }
          : UNPAID_STATUS;
      }
      if (path === '/verify/refund-status') return { available: false };
      if (path === '/auth/me') {
        return { ...FAKE_MEMBER, bot_shield_verified: confirmed };
      }
      throw new Error(`Unexpected GET ${path}`);
    });
    vi.mocked(api.post).mockImplementation(async (path: string) => {
      if (path === '/verify/confirm') {
        confirmed = true;
        return { verified: true, trust_score: 60, tier: 'gold' };
      }
      throw new Error(`Unexpected POST ${path}`);
    });

    const { getByRole, getByText, queryByRole } = render(
      <MemoryRouter
        initialEntries={[
          '/app/verify?status=success&checkoutId=L1&orderId=ORDER1&transactionId=ORDER1',
        ]}
      >
        <Verify />
      </MemoryRouter>
    );

    await waitFor(() =>
      expect(getByRole('region', { name: 'Payment received.' })).toBeDefined()
    );
    expect(api.post).toHaveBeenCalledWith('/verify/confirm', {
      order_id: 'ORDER1',
      transaction_id: 'ORDER1',
    });
    expect(
      getByText('You paid $1 for the Bot-Shield human check.')
    ).toBeDefined();
    expect(
      getByText('Payment confirmed. Your Verified Human badge is now active.')
    ).toBeDefined();
    expect(getByText('Topic boards and the USA group chat')).toBeDefined();
    expect(
      getByRole('link', { name: 'Go to Discover' }).getAttribute('href')
    ).toBe('/app');
    expect(queryByRole('button', { name: /Pay \$1/ })).toBeNull();
    expect(sessionStorage.getItem('yai.checkout.bot_shield')).toBeNull();
  });

  it('tells a member whose payment is already on the account that they already paid, offers the timed question with no charge, and shows no pay button', async () => {
    vi.mocked(api.get).mockImplementation(async (path: string) => {
      if (path === '/verify/status') {
        return { ...UNPAID_STATUS, bot_shield_paid: true, checks_completed: 2 };
      }
      if (path === '/verify/refund-status') return { available: false };
      throw new Error(`Unexpected GET ${path}`);
    });

    const { findByRole, getByRole, queryByRole } = render(
      <MemoryRouter initialEntries={['/app/verify']}>
        <Verify />
      </MemoryRouter>
    );

    expect(
      await findByRole('heading', { name: 'You already paid.' })
    ).toBeDefined();
    expect(document.body.textContent).toContain('Your $1 is paid.');
    expect(document.body.textContent).not.toContain(
      'finish the $1 Square payment'
    );
    expect(getByRole('button', { name: /Start Verification/i })).toBeDefined();
    expect(queryByRole('button', { name: /Pay \$1/ })).toBeNull();
    expect(queryByRole('link', { name: /Pay \$1/ })).toBeNull();
  });

  it('tells a verified member they already paid and offers nothing to pay', async () => {
    vi.mocked(api.get).mockImplementation(async (path: string) => {
      if (path === '/verify/status') {
        return {
          ...UNPAID_STATUS,
          verified: true,
          tier: 'gold',
          bot_shield_paid: true,
          trust_score: 60,
          checks_completed: 3,
        };
      }
      if (path === '/verify/refund-status') return { available: false };
      throw new Error(`Unexpected GET ${path}`);
    });

    const { findByText, queryByRole } = render(
      <MemoryRouter initialEntries={['/app/verify']}>
        <Verify />
      </MemoryRouter>
    );

    expect(await findByText(/You already paid\./)).toBeDefined();
    expect(queryByRole('button', { name: /Start Verification/i })).toBeNull();
    expect(queryByRole('button', { name: /Pay \$1/ })).toBeNull();
    expect(queryByRole('link', { name: /Pay \$1/ })).toBeNull();
  });
});
