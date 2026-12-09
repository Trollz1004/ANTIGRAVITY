import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  checkoutKeyFor,
  createPayLock,
  errorStatus,
  forgetCheckoutKey,
  legacyCheckoutReturnPath,
  readCheckoutReturn,
} from './checkoutSession';

describe('one checkout key per tab and flow', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('makes a key once and gives the same key back on every call, also after a reload of the page', async () => {
    const first = checkoutKeyFor('bot_shield');
    const second = checkoutKeyFor('bot_shield');

    expect(first).toBe(second);
    expect(first).toMatch(/^[A-Za-z0-9-]{16,64}$/);

    vi.resetModules();
    const reloaded = await import('./checkoutSession');
    expect(reloaded.checkoutKeyFor('bot_shield')).toBe(first);
  });

  it('keeps each flow on its own key', () => {
    const botShield = checkoutKeyFor('bot_shield');
    const founder = checkoutKeyFor('founding_member');

    expect(botShield).not.toBe(founder);
    expect(checkoutKeyFor('founding_member')).toBe(founder);
  });

  it('forgets the key for one flow after payment so the next checkout starts fresh', () => {
    const paid = checkoutKeyFor('3_month');
    const other = checkoutKeyFor('12_month');

    forgetCheckoutKey('3_month');

    expect(checkoutKeyFor('3_month')).not.toBe(paid);
    expect(checkoutKeyFor('12_month')).toBe(other);
  });

  it('still hands out one stable key when the browser blocks sessionStorage', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    const first = checkoutKeyFor('royalty');

    expect(first).toMatch(/^[A-Za-z0-9-]{16,64}$/);
    expect(checkoutKeyFor('royalty')).toBe(first);
  });
});

describe('pay lock', () => {
  it('lets the first click through and holds every later click until released', () => {
    const lock = createPayLock();

    expect(lock.tryAcquire()).toBe(true);
    expect(lock.tryAcquire()).toBe(false);
    expect(lock.isHeld()).toBe(true);

    lock.release();

    expect(lock.isHeld()).toBe(false);
    expect(lock.tryAcquire()).toBe(true);
  });
});

describe('what Square adds to the return address', () => {
  it('reads orderId and transactionId as hints for the API to check with Square', () => {
    expect(
      readCheckoutReturn(
        '?status=success&checkoutId=L1&orderId=ORDER_123-abc&transactionId=TXN9'
      )
    ).toEqual({ order_id: 'ORDER_123-abc', transaction_id: 'TXN9' });
  });

  it('drops anything that is not a plain Square id', () => {
    expect(readCheckoutReturn('?orderId=%3Cscript%3E&transactionId=')).toEqual(
      {}
    );
    expect(readCheckoutReturn(`?orderId=${'A'.repeat(200)}`)).toEqual({});
    expect(readCheckoutReturn('')).toEqual({});
  });
});

describe('returns from links made before this change', () => {
  it('sends /app/profile?checkout=success&tier=3_month to the plan page and keeps the Square ids', () => {
    expect(
      legacyCheckoutReturnPath(
        '?checkout=success&tier=3_month&orderId=O1&transactionId=O1'
      )
    ).toBe('/app/checkout/3_month?status=success&orderId=O1&transactionId=O1');
  });

  it('leaves every other profile visit alone', () => {
    expect(legacyCheckoutReturnPath('')).toBeNull();
    expect(legacyCheckoutReturnPath('?tier=3_month')).toBeNull();
    expect(legacyCheckoutReturnPath('?checkout=success&tier=evil')).toBeNull();
  });

  it('leaves a PayPal return alone, because Square has nothing to check there', () => {
    expect(
      legacyCheckoutReturnPath('?checkout=success&rail=paypal&tier=3_month')
    ).toBeNull();
    expect(
      legacyCheckoutReturnPath('?checkout=success&rail=cashapp&tier=3_month')
    ).toBe('/app/checkout/3_month?status=success');
  });
});

describe('error status', () => {
  it('reads the HTTP status from an API error without needing the class', () => {
    expect(errorStatus({ status: 409, message: 'x' })).toBe(409);
    expect(errorStatus(new Error('plain'))).toBeNull();
    expect(errorStatus(null)).toBeNull();
  });
});
