import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { PayMethods } from './PayMethods';
import { api } from '../../lib/api';
import { goToCheckout } from '../../lib/checkoutSession';

vi.mock('../../lib/api', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

vi.mock('../../lib/checkoutSession', async () => {
  const actual = await vi.importActual<
    typeof import('../../lib/checkoutSession')
  >('../../lib/checkoutSession');
  return { ...actual, goToCheckout: vi.fn() };
});

describe('PayMethods (/app/pay)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
  });

  it('locks the Square button on the first click and keeps it locked while the page leaves for Square', async () => {
    let answer!: (value: { checkout_url: string }) => void;
    vi.mocked(api.post).mockImplementation(
      () =>
        new Promise(resolve => {
          answer = resolve as typeof answer;
        })
    );
    const { getByRole } = render(
      <MemoryRouter initialEntries={['/app/pay']}>
        <PayMethods />
      </MemoryRouter>
    );

    const pay = getByRole('button', { name: 'Pay with square' });
    await act(async () => {
      pay.click();
      pay.click();
    });

    const locked = getByRole('button', {
      name: 'Opening secure Square checkout…',
    }) as HTMLButtonElement;
    expect(locked.disabled).toBe(true);
    expect(locked.getAttribute('aria-busy')).toBe('true');
    expect(api.post).toHaveBeenCalledTimes(1);
    expect(api.post).toHaveBeenCalledWith('/billing/checkout-link', {
      tier: 'founding_member',
      idempotency_key: expect.stringMatching(/^[A-Za-z0-9-]{16,64}$/),
    });

    await act(async () => {
      answer({ checkout_url: 'https://square.link/u/fake-founder' });
    });

    expect(goToCheckout).toHaveBeenCalledTimes(1);
    expect(goToCheckout).toHaveBeenCalledWith(
      'https://square.link/u/fake-founder'
    );
    expect(
      (
        getByRole('button', {
          name: 'Opening secure Square checkout…',
        }) as HTMLButtonElement
      ).disabled
    ).toBe(true);
  });

  it('sends the Cash App rail the same checkout key as the Square rail, so a switch of rail still gets the one link for the plan', async () => {
    sessionStorage.setItem(
      'yai.checkout.founding_member',
      'key-founder-0000000001'
    );
    vi.mocked(api.post).mockResolvedValue({
      checkout_url: 'https://square.link/u/fake-founder',
    });
    const { getByRole } = render(
      <MemoryRouter initialEntries={['/app/pay']}>
        <PayMethods />
      </MemoryRouter>
    );

    await act(async () => {
      getByRole('button', { name: /Cash App/ }).click();
    });
    await act(async () => {
      getByRole('button', { name: 'Pay with cashapp' }).click();
    });

    expect(api.post).toHaveBeenCalledTimes(1);
    expect(api.post).toHaveBeenCalledWith('/billing/cashapp/checkout', {
      tier: 'founding_member',
      idempotency_key: 'key-founder-0000000001',
    });
    expect(goToCheckout).toHaveBeenCalledWith(
      'https://square.link/u/fake-founder'
    );
  });

  it('tells a buyer who already paid for the plan that they already paid, and sends nobody to Square', async () => {
    vi.mocked(api.post).mockRejectedValue(
      Object.assign(
        new Error(
          'You already paid for the Founding Member plan. It is active on your account.'
        ),
        { status: 409 }
      )
    );
    const { getByRole, getByText } = render(
      <MemoryRouter initialEntries={['/app/pay']}>
        <PayMethods />
      </MemoryRouter>
    );

    await act(async () => {
      getByRole('button', { name: 'Pay with square' }).click();
    });

    expect(getByText('You already paid for this plan.')).toBeDefined();
    expect(
      getByText(
        'You already paid for the Founding Member plan. It is active on your account.'
      )
    ).toBeDefined();
    expect(goToCheckout).not.toHaveBeenCalled();
  });

  it('renders a top $1 Bot-Shield Human Check card linking to /app/verify before checkout rails', () => {
    const { container, getAllByText } = render(
      <MemoryRouter initialEntries={['/app/pay']}>
        <PayMethods />
      </MemoryRouter>
    );

    expect(getAllByText(/\$1 Bot-Shield Human Check/i).length).toBeGreaterThan(
      0
    );

    const verifyLinks = Array.from(
      container.querySelectorAll('a[href="/app/verify"]')
    );
    expect(verifyLinks.length).toBeGreaterThan(0);
  });

  it('renders live Founder Plans copy, https://youandinotai.com/?ref= links, zero github.io links, and zero Plaid stub text', () => {
    const { container, getAllByText } = render(
      <MemoryRouter initialEntries={['/app/pay']}>
        <PayMethods />
      </MemoryRouter>
    );

    expect(getAllByText(/Founder Plans/i).length).toBeGreaterThan(0);

    const links = Array.from(container.querySelectorAll('a')).map(
      a => a.getAttribute('href') || ''
    );
    expect(
      links.some(href => href.startsWith('https://youandinotai.com/?ref='))
    ).toBe(true);
    expect(links.some(href => /github\.io/i.test(href))).toBe(false);

    const text = container.textContent || '';
    expect(text).not.toMatch(/github\.io/i);
    expect(text).not.toMatch(/pre-order/i);
    expect(text).not.toMatch(/Plaid/i);
    expect(text).not.toMatch(/Wire Plaid Link JS/i);
  });

  it('offers only the ways to pay that turn the plan on by themselves', () => {
    const { container, getByRole } = render(
      <MemoryRouter initialEntries={['/app/pay']}>
        <PayMethods />
      </MemoryRouter>
    );
    expect(getByRole('button', { name: /^Square/ })).toBeDefined();
    expect(getByRole('button', { name: /^Cash App/ })).toBeDefined();
    expect(container.textContent).not.toMatch(/paypal|tip jar/i);
  });
});
