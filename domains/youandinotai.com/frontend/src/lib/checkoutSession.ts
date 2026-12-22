/**
 * One checkout per tab and plan.
 *
 * The browser makes one key per checkout flow and keeps it in sessionStorage,
 * so a second click, a double submit or a reload sends the API the same key
 * and gets the same Square payment link back.
 */

export type CheckoutFlow =
  | 'bot_shield'
  | 'founding_member'
  | '3_month'
  | '12_month'
  | 'royalty';

export interface CheckoutReturnHints {
  order_id?: string;
  transaction_id?: string;
}

export interface PayLock {
  tryAcquire: () => boolean;
  isHeld: () => boolean;
  release: () => void;
}

const STORAGE_PREFIX = 'yai.checkout.';
const KEY_PATTERN = /^[A-Za-z0-9-]{16,64}$/;
const SQUARE_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
const PLAN_FLOWS = new Set([
  'founding_member',
  '3_month',
  '12_month',
  'royalty',
]);
const SQUARE_RETURN_RAILS = new Set(['square', 'cashapp']);

// Used when the browser blocks sessionStorage, so one page still keeps one key.
const keysInMemory = new Map<string, string>();

function storageName(flow: string): string {
  return `${STORAGE_PREFIX}${flow}`;
}

function makeKey(): string {
  const cryptoApi = globalThis.crypto;
  if (cryptoApi && typeof cryptoApi.randomUUID === 'function') {
    return cryptoApi.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (cryptoApi && typeof cryptoApi.getRandomValues === 'function') {
    cryptoApi.getRandomValues(bytes);
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

function readStoredKey(name: string): string | null {
  try {
    const value = window.sessionStorage.getItem(name);
    return value && KEY_PATTERN.test(value) ? value : null;
  } catch {
    return null;
  }
}

function storeKey(name: string, value: string): void {
  try {
    window.sessionStorage.setItem(name, value);
  } catch {
    // Storage is blocked; the copy in memory still holds this page to one key.
  }
}

/** The checkout key for this tab and flow, made once and reused after that. */
export function checkoutKeyFor(flow: CheckoutFlow | string): string {
  const name = storageName(flow);
  const stored = readStoredKey(name);
  if (stored) {
    keysInMemory.set(name, stored);
    return stored;
  }
  const remembered = keysInMemory.get(name);
  if (remembered) {
    storeKey(name, remembered);
    return remembered;
  }
  const created = makeKey();
  keysInMemory.set(name, created);
  storeKey(name, created);
  return created;
}

/** Drop the key once the payment is confirmed, so the next checkout is new. */
export function forgetCheckoutKey(flow: CheckoutFlow | string): void {
  const name = storageName(flow);
  keysInMemory.delete(name);
  try {
    window.sessionStorage.removeItem(name);
  } catch {
    // Nothing stored to remove.
  }
}

/** A lock taken on the first click, before React has re-rendered the button. */
export function createPayLock(): PayLock {
  let held = false;
  return {
    tryAcquire: () => {
      if (held) return false;
      held = true;
      return true;
    },
    isHeld: () => held,
    release: () => {
      held = false;
    },
  };
}

/**
 * Square adds orderId and transactionId to the return address. They are only
 * hints: the API checks them with Square before it counts anything as paid.
 */
export function readCheckoutReturn(search: string): CheckoutReturnHints {
  const params = new URLSearchParams(search);
  const hints: CheckoutReturnHints = {};
  const orderId = params.get('orderId');
  if (orderId && SQUARE_ID_PATTERN.test(orderId)) {
    hints.order_id = orderId;
  }
  const transactionId = params.get('transactionId');
  if (transactionId && SQUARE_ID_PATTERN.test(transactionId)) {
    hints.transaction_id = transactionId;
  }
  return hints;
}

/**
 * Links made before this change send buyers back to
 * /app/profile?checkout=success&tier=…; send them to the plan page instead,
 * which asks the API to check the payment.
 */
export function legacyCheckoutReturnPath(search: string): string | null {
  const params = new URLSearchParams(search);
  if (params.get('checkout') !== 'success') return null;
  const tier = params.get('tier') || '';
  if (!PLAN_FLOWS.has(tier)) return null;
  const rail = params.get('rail');
  if (rail && !SQUARE_RETURN_RAILS.has(rail)) return null;
  const next = new URLSearchParams({ status: 'success' });
  const hints = readCheckoutReturn(search);
  if (hints.order_id) next.set('orderId', hints.order_id);
  if (hints.transaction_id) next.set('transactionId', hints.transaction_id);
  return `/app/checkout/${tier}?${next.toString()}`;
}

/** The HTTP status on an API error, read without needing the error class. */
export function errorStatus(err: unknown): number | null {
  if (typeof err === 'object' && err !== null && 'status' in err) {
    const status = (err as { status?: unknown }).status;
    return typeof status === 'number' ? status : null;
  }
  return null;
}

/** Leave for Square's hosted checkout in this tab. */
export function goToCheckout(url: string): void {
  window.location.assign(url);
}
