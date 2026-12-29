import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import { CheckoutLaunch } from './CheckoutLaunch';
import { ApiError, api } from '../../lib/api';
import { goToCheckout } from '../../lib/checkoutSession';
import { useAuth } from '../../lib/auth';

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

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/app/checkout/:tier" element={<CheckoutLaunch />} />
      </Routes>
    </MemoryRouter>
  );
}

// What the browser fires when Back shows this page again: `persisted` is true
// when it comes out of the back-forward cache as it was left.
function pageShow(persisted: boolean): Event {
  return new PageTransitionEvent('pageshow', { persisted });
}

describe('CheckoutLaunch, one Square link per checkout', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('sends the same checkout key on a reload so the API hands back the same link, and goes to Square once', async () => {
    vi.mocked(api.post).mockResolvedValue({
      checkout_url: 'https://square.link/u/fake-founder',
      session_id: 'session-1',
      rail: 'square',
    });

    const first = renderAt('/app/checkout/founding_member');
    await waitFor(() => expect(goToCheckout).toHaveBeenCalledTimes(1));
    expect(goToCheckout).toHaveBeenCalledWith(
      'https://square.link/u/fake-founder'
    );
    expect(
      first.getByText('Opening secure Square checkout…', { exact: false })
    ).toBeDefined();
    first.unmount();

    renderAt('/app/checkout/founding_member');
    await waitFor(() => expect(api.post).toHaveBeenCalledTimes(2));

    const [firstCall, reloadCall] = vi.mocked(api.post).mock.calls;
    expect(firstCall[0]).toBe('/billing/checkout-link');
    const firstBody = firstCall[1] as { tier: string; idempotency_key: string };
    const reloadBody = reloadCall[1] as {
      tier: string;
      idempotency_key: string;
    };
    expect(firstBody.tier).toBe('founding_member');
    expect(firstBody.idempotency_key).toMatch(/^[A-Za-z0-9-]{16,64}$/);
    expect(reloadBody.idempotency_key).toBe(firstBody.idempotency_key);
  });

  it('after Back from Square, offers a retry instead of a spinner that never stops, and the retry gets the same link', async () => {
    vi.mocked(api.post).mockResolvedValue({
      checkout_url: 'https://square.link/u/fake-founder',
      session_id: 'session-1',
      rail: 'square',
    });
    const { getByRole, getByText, queryByText } = renderAt(
      '/app/checkout/founding_member'
    );
    await waitFor(() => expect(goToCheckout).toHaveBeenCalledTimes(1));
    expect(
      getByText('Opening secure Square checkout…', { exact: false })
    ).toBeDefined();

    // A pageshow that is not from the back-forward cache changes nothing.
    act(() => {
      window.dispatchEvent(pageShow(false));
    });
    expect(
      getByText('Opening secure Square checkout…', { exact: false })
    ).toBeDefined();

    act(() => {
      window.dispatchEvent(pageShow(true));
    });

    expect(
      queryByText('Opening secure Square checkout…', { exact: false })
    ).toBeNull();
    expect(
      getByText(
        'Square checkout is not open in this tab. Try again to open it. If you already paid, the page will say so and you will not be charged twice.'
      )
    ).toBeDefined();
    await act(async () => {
      getByRole('button', { name: /Try Again/i }).click();
    });
    await waitFor(() => expect(goToCheckout).toHaveBeenCalledTimes(2));
    const [firstCall, retryCall] = vi.mocked(api.post).mock.calls;
    expect(retryCall[0]).toBe('/billing/checkout-link');
    expect((retryCall[1] as { idempotency_key: string }).idempotency_key).toBe(
      (firstCall[1] as { idempotency_key: string }).idempotency_key
    );
  });

  it('shows a buyer who already paid that they already paid and never sends them to Square', async () => {
    vi.mocked(api.post).mockRejectedValue(
      new ApiError(
        409,
        'You already paid for the Founding Member plan. It is active on your account.'
      )
    );

    const { getByRole, getByText, queryByRole } = renderAt(
      '/app/checkout/founding_member'
    );

    await waitFor(() =>
      expect(
        getByRole('heading', { name: 'You already paid for this plan.' })
      ).toBeDefined()
    );
    expect(
      getByText(
        'You already paid for the Founding Member plan. It is active on your account.'
      )
    ).toBeDefined();
    expect(goToCheckout).not.toHaveBeenCalled();
    expect(queryByRole('button', { name: /Try Again/i })).toBeNull();
    expect(api.get).toHaveBeenCalledWith('/auth/me');
  });

  it('on the way back from Square asks the API to check the order and shows the success screen', async () => {
    sessionStorage.setItem('yai.checkout.3_month', 'key-before-payment-0001');
    vi.mocked(api.post).mockImplementation(async (path: string) => {
      if (path === '/billing/checkout/confirm') {
        return {
          paid: true,
          tier: '3_month',
          active_until: '2027-03-05T12:00:00+00:00',
        };
      }
      throw new Error(`Unexpected POST ${path}`);
    });

    const { getByRole, getByText } = renderAt(
      '/app/checkout/3_month?status=success&checkoutId=L1&orderId=ORDER1&transactionId=ORDER1'
    );

    await waitFor(() =>
      expect(getByRole('region', { name: 'Payment received.' })).toBeDefined()
    );
    expect(api.post).toHaveBeenCalledWith('/billing/checkout/confirm', {
      tier: '3_month',
      order_id: 'ORDER1',
      transaction_id: 'ORDER1',
    });
    expect(api.post).not.toHaveBeenCalledWith(
      '/billing/checkout-link',
      expect.anything()
    );
    expect(
      getByText('You paid $39.99 for the 3-Month Founder plan.')
    ).toBeDefined();
    expect(getByText(/Active until March 5, 2027\./)).toBeDefined();
    expect(
      getByText('LoveBot: compatibility checks, dating tips and gift ideas')
    ).toBeDefined();
    expect(sessionStorage.getItem('yai.checkout.3_month')).toBeNull();
    expect(goToCheckout).not.toHaveBeenCalled();
  });

  it('keeps asking while Square finishes, then shows the success screen', async () => {
    vi.useFakeTimers();
    let calls = 0;
    vi.mocked(api.post).mockImplementation(async (path: string) => {
      if (path === '/billing/checkout/confirm') {
        calls += 1;
        return calls < 2
          ? { paid: false, tier: 'founding_member' }
          : { paid: true, tier: 'founding_member', active_until: null };
      }
      throw new Error(`Unexpected POST ${path}`);
    });

    const { getByRole, getByText } = renderAt(
      '/app/checkout/founding_member?status=success'
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(
      getByText('We are waiting for Square to confirm your payment.')
    ).toBeDefined();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000);
    });
    expect(calls).toBe(2);
    expect(getByRole('region', { name: 'Payment received.' })).toBeDefined();
  });

  it('loads the member again once the plan is paid, so the other pages know about it', async () => {
    vi.mocked(api.post).mockResolvedValue({ paid: true, tier: '3_month' });
    vi.mocked(api.get).mockResolvedValue({
      id: 'm1',
      subscription_active: true,
    });

    renderAt('/app/checkout/3_month?status=success');

    await waitFor(() =>
      expect(useAuth.getState().user).toMatchObject({
        id: 'm1',
        subscription_active: true,
      })
    );
    expect(api.get).toHaveBeenCalledWith('/auth/me');
  });

  it('keeps the member signed in when that second look fails', async () => {
    useAuth.setState({ user: { id: 'm1' } as never });
    vi.mocked(api.post).mockResolvedValue({ paid: true, tier: '3_month' });
    vi.mocked(api.get).mockRejectedValue(new Error('offline'));

    const { getByRole } = renderAt('/app/checkout/3_month?status=success');

    await waitFor(() =>
      expect(getByRole('region', { name: 'Payment received.' })).toBeDefined()
    );
    await waitFor(() => expect(api.get).toHaveBeenCalledWith('/auth/me'));
    expect(useAuth.getState().user).toMatchObject({ id: 'm1' });
  });

  it('drops that second look when the member signed out meanwhile', async () => {
    useAuth.setState({ user: { id: 'm1' } as never });
    vi.mocked(api.post).mockResolvedValue({ paid: true, tier: '3_month' });
    let answer: (user: unknown) => void = () => {};
    vi.mocked(api.get).mockReturnValue(
      new Promise(resolve => {
        answer = resolve;
      }) as never
    );

    renderAt('/app/checkout/3_month?status=success');
    await waitFor(() => expect(api.get).toHaveBeenCalledWith('/auth/me'));
    useAuth.setState({ user: null });
    answer({ id: 'm1', subscription_active: true });
    await new Promise(resolve => setTimeout(resolve, 0));

    expect(useAuth.getState().user).toBeNull();
  });
});
