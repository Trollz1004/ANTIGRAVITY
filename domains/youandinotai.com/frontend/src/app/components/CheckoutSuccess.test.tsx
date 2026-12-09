import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import { CheckoutSuccess } from './CheckoutSuccess';

function mockReducedMotion(reduced: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: reduced && query.includes('prefers-reduced-motion: reduce'),
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

function renderSuccess() {
  return render(
    <MemoryRouter>
      <CheckoutSuccess
        title="Payment received."
        paidLine="You paid $1 for the Bot-Shield human check."
        lead="Payment confirmed. Your Verified Human badge is now active."
        unlocks={['Discover members, swipe and match', 'Message your matches']}
        nextLine="Finish your profile so your matches know who they are talking to."
        actions={[
          { to: '/app', label: 'Go to Discover' },
          { to: '/app/profile', label: 'Finish my profile' },
        ]}
      />
    </MemoryRouter>
  );
}

describe('CheckoutSuccess', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    // jsdom has no matchMedia of its own
    delete (window as { matchMedia?: unknown }).matchMedia;
  });

  it('says in plain words what was paid, what it unlocks and what happens next', () => {
    mockReducedMotion(false);
    const { getByRole, getByText } = renderSuccess();

    const region = getByRole('region', { name: 'Payment received.' });
    expect(
      within(region).getByText('You paid $1 for the Bot-Shield human check.')
    ).toBeDefined();
    expect(
      getByText('Payment confirmed. Your Verified Human badge is now active.')
    ).toBeDefined();
    const unlocked = within(region).getByRole('list', {
      name: 'Now open on your account',
    });
    expect(within(unlocked).getAllByRole('listitem')).toHaveLength(2);
    expect(
      within(region).getByText(
        'Finish your profile so your matches know who they are talking to.'
      )
    ).toBeDefined();
    expect(
      within(region)
        .getByRole('link', { name: 'Go to Discover' })
        .getAttribute('href')
    ).toBe('/app');
  });

  it('lifts each line out of a mask with a 0.06 second stagger when motion is allowed', () => {
    mockReducedMotion(false);
    const { container, getByRole } = renderSuccess();

    const region = getByRole('region', { name: 'Payment received.' });
    expect(region.getAttribute('data-motion')).toBe('full');
    const lines = Array.from(
      container.querySelectorAll<HTMLElement>('.km-rise-mask > .km-rise-line')
    );
    expect(lines.length).toBeGreaterThanOrEqual(4);
    expect(
      lines.map(line => line.style.getPropertyValue('--km-rise-i'))
    ).toEqual(lines.map((_, index) => String(index)));
  });

  it('shows everything at once with no motion when the visitor asks for reduced motion', () => {
    mockReducedMotion(true);
    const { container, getByRole, getByText } = renderSuccess();

    const region = getByRole('region', { name: 'Payment received.' });
    expect(region.getAttribute('data-motion')).toBe('reduced');
    expect(container.querySelectorAll('.km-rise-line')).toHaveLength(0);
    expect(
      getByText('Payment confirmed. Your Verified Human badge is now active.')
    ).toBeDefined();
  });
});
