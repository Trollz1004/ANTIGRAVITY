import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle, LoaderCircle, RotateCw } from 'lucide-react';

import { api } from '../../lib/api';
import { useAuth, type User } from '../../lib/auth';
import {
  checkoutKeyFor,
  errorStatus,
  forgetCheckoutKey,
  goToCheckout,
  readCheckoutReturn,
} from '../../lib/checkoutSession';
import { CheckoutSuccess } from '../components/CheckoutSuccess';

const PLAN_LABELS: Record<string, string> = {
  founding_member: 'Founding Member',
  '3_month': '3-Month Founder',
  '12_month': '12-Month Founder',
  royalty: 'Royalty Card',
};

const PLAN_PRICES: Record<string, string> = {
  founding_member: '$14.99/mo',
  '3_month': '$39.99',
  '12_month': '$99.99',
  royalty: '$2,500',
};

// What the one Square payment for the plan charged.
const PLAN_PAID: Record<string, string> = {
  founding_member: '$14.99',
  '3_month': '$39.99',
  '12_month': '$99.99',
  royalty: '$2,500',
};

// Only what an active plan really opens in the code: the LoveBot routes check
// for an active plan, and a verified member with an active plan shows the
// Founding Member badge on their profile card (the platinum tier).
const PLAN_UNLOCKS = [
  'LoveBot: compatibility checks, dating tips and gift ideas',
  'The Founding Member badge on your profile card while your Verified Human badge is on',
];

const OPENING_LABEL = 'Opening secure Square checkout…';
const RETURNED_MESSAGE =
  'Square checkout is not open in this tab. Try again to open it. If you already paid, the page will say so and you will not be charged twice.';
const WAITING_MESSAGE = 'We are waiting for Square to confirm your payment.';
const CONFIRM_POLL_INTERVAL_MS = 3000;
const CONFIRM_POLL_MAX_TRIES = 20;

interface CheckoutResponse {
  checkout_url: string;
  session_id: string;
}

interface ConfirmResponse {
  paid: boolean;
  tier: string;
  active_until?: string | null;
}

type Stage =
  | { kind: 'opening' }
  | { kind: 'returned' }
  | { kind: 'confirming' }
  | { kind: 'waiting'; gaveUp: boolean }
  | { kind: 'paid'; activeUntil: string | null }
  | { kind: 'already-paid'; message: string }
  | { kind: 'error'; message: string };

function isReturnFromSquare(search: string): boolean {
  return new URLSearchParams(search).get('status') === 'success';
}

function formatActiveUntil(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);
}

function messageFrom(err: unknown, fallback: string): string {
  return err instanceof Error && err.message ? err.message : fallback;
}

// The member was loaded before the payment, so the other pages still see the
// old plan. A failed look changes nothing: the member stays signed in.
async function refreshMember(): Promise<void> {
  const before = useAuth.getState().user?.id;
  try {
    const user = await api.get<User>('/auth/me');
    // Signed out, or someone else signed in, while this was on its way.
    if (user && useAuth.getState().user?.id === before) {
      useAuth.setState({ user });
    }
  } catch {
    // The next page load gets it.
  }
}

export function CheckoutLaunch() {
  const { tier } = useParams<{ tier: string }>();
  const location = useLocation();
  const [returning] = useState(() => isReturnFromSquare(location.search));
  const [returnHints] = useState(() => readCheckoutReturn(location.search));
  const [stage, setStage] = useState<Stage>(() =>
    returning ? { kind: 'confirming' } : { kind: 'opening' }
  );
  const [attempt, setAttempt] = useState(0);
  const leftForSquare = useRef(false);

  const knownTier = Boolean(tier && PLAN_LABELS[tier]);

  // Leaving for Square. One key per tab and plan, so a reload or a second
  // visit gets the same Square link back from the API.
  useEffect(() => {
    if (returning) return;
    let cancelled = false;

    const launch = async () => {
      if (!tier || !knownTier) {
        setStage({ kind: 'error', message: 'Unknown founder plan.' });
        return;
      }
      setStage({ kind: 'opening' });
      try {
        const response = await api.post<CheckoutResponse>(
          '/billing/checkout-link',
          { tier, idempotency_key: checkoutKeyFor(tier) }
        );
        if (cancelled || leftForSquare.current) return;
        leftForSquare.current = true;
        goToCheckout(response.checkout_url);
      } catch (err) {
        if (cancelled) return;
        // Another tab or an earlier visit paid: show the plan on every page.
        if (errorStatus(err) === 409) void refreshMember();
        const message = messageFrom(
          err,
          'Secure Square checkout is temporarily unavailable.'
        );
        setStage(
          errorStatus(err) === 409
            ? { kind: 'already-paid', message }
            : { kind: 'error', message }
        );
      }
    };

    void launch();
    return () => {
      cancelled = true;
    };
  }, [tier, knownTier, attempt, returning]);

  // The browser's Back button can bring this page back from the back-forward
  // cache as it was left: on its way to Square, with the spinner turning and
  // nothing left to stop it. Offer a retry instead, as the Pay and Verify
  // pages do.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      leftForSquare.current = false;
      setStage(current =>
        current.kind === 'opening' ? { kind: 'returned' } : current
      );
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  // Back from Square. The API checks the payment with Square, never the query
  // string alone. Square can take a moment, so ask again every 3 seconds.
  useEffect(() => {
    if (!returning) return;
    let cancelled = false;
    let timer: number | null = null;

    const confirm = async (tryNumber: number) => {
      if (!tier || !knownTier) {
        setStage({ kind: 'error', message: 'Unknown founder plan.' });
        return;
      }
      try {
        const result = await api.post<ConfirmResponse>(
          '/billing/checkout/confirm',
          { tier, ...returnHints }
        );
        if (cancelled) return;
        if (result.paid) {
          forgetCheckoutKey(tier);
          setStage({ kind: 'paid', activeUntil: result.active_until ?? null });
          void refreshMember();
          return;
        }
        const gaveUp = tryNumber >= CONFIRM_POLL_MAX_TRIES;
        setStage({ kind: 'waiting', gaveUp });
        if (!gaveUp) {
          timer = window.setTimeout(() => {
            timer = null;
            void confirm(tryNumber + 1);
          }, CONFIRM_POLL_INTERVAL_MS);
        }
      } catch (err) {
        if (cancelled) return;
        setStage({
          kind: 'error',
          message: messageFrom(
            err,
            'We could not check your payment yet. Try again in a few seconds.'
          ),
        });
      }
    };

    setStage({ kind: 'confirming' });
    void confirm(1);
    return () => {
      cancelled = true;
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [tier, knownTier, attempt, returning, returnHints]);

  const label = tier && PLAN_LABELS[tier] ? PLAN_LABELS[tier] : 'Founder plan';
  const price = tier ? PLAN_PRICES[tier] : undefined;

  if (stage.kind === 'paid' && tier) {
    const activeUntil = formatActiveUntil(stage.activeUntil);
    return (
      <div className="min-h-screen bg-[#0A0B0D] px-4 py-4 text-[#F4F1EA] sm:py-10">
        <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-2xl items-start justify-center sm:items-center">
          <div className="w-full">
            <CheckoutSuccess
              kicker="Founder plan"
              title="Payment received."
              paidLine={`You paid ${PLAN_PAID[tier]} for the ${label} plan.`}
              lead={
                activeUntil
                  ? `Your plan is on. Active until ${activeUntil}.`
                  : 'Your plan is on and active on your account now.'
              }
              unlocks={PLAN_UNLOCKS}
              nextLine="Next, open LoveBot with the button below. If you have not done the $1 Bot-Shield check yet, do it next so your badge can show."
              actions={[
                { to: '/app/lovebot', label: 'Open LoveBot' },
                { to: '/app/profile', label: 'Back to profile' },
              ]}
            />
          </div>
        </div>
      </div>
    );
  }

  const working = stage.kind === 'opening' || stage.kind === 'confirming';
  const waiting = stage.kind === 'waiting';
  const canRetry =
    stage.kind === 'error' ||
    stage.kind === 'returned' ||
    (stage.kind === 'waiting' && stage.gaveUp);

  return (
    <div className="min-h-screen bg-[#0A0B0D] px-4 py-4 text-[#F4F1EA] sm:py-8">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-3xl items-start justify-center sm:items-center">
        <div className="glass-strong w-full rounded-xl p-6 text-center sm:p-8 md:p-10">
          <div className="app-kicker mb-3">Secure Checkout</div>
          {(working || waiting) && (
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-xl border border-[#3A3F45] bg-[#1A1E25] text-[#FFD21E]">
              <LoaderCircle className="h-8 w-8 animate-spin" />
            </div>
          )}

          {stage.kind === 'already-paid' ? (
            <>
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-xl border border-[#3A3F45] bg-[#1A1E25] text-[#FFD21E]">
                <CheckCircle className="h-8 w-8" aria-hidden="true" />
              </div>
              <h1 className="app-title mx-auto max-w-2xl">
                You already paid for this plan.
              </h1>
              <p className="app-subtitle mx-auto mt-4 max-w-2xl">
                {stage.message}
              </p>
              <p className="mx-auto mt-3 max-w-2xl text-base font-medium text-[#C9CBCE]">
                No new charge was made.
              </p>
            </>
          ) : (
            <>
              <h1 className="app-title mx-auto max-w-2xl">{label} checkout.</h1>
              {price && (
                <div
                  data-testid="checkout-tier-price"
                  className="mx-auto mt-3 inline-flex items-center gap-2 rounded-lg border border-[#3A3F45] bg-[#1A1E25] px-4 py-1.5 font-mono text-sm font-semibold text-[#FFD21E]"
                >
                  <span>{label}</span>
                  <span aria-hidden="true">·</span>
                  <span>{price}</span>
                </div>
              )}
            </>
          )}

          {stage.kind === 'opening' && (
            <p role="status" className="app-subtitle mx-auto mt-4 max-w-2xl">
              {OPENING_LABEL} Your payment stays linked to your account.
            </p>
          )}
          {stage.kind === 'returned' && (
            <p role="status" className="app-subtitle mx-auto mt-4 max-w-2xl">
              {RETURNED_MESSAGE}
            </p>
          )}
          {stage.kind === 'confirming' && (
            <p role="status" className="app-subtitle mx-auto mt-4 max-w-2xl">
              Checking your payment with Square…
            </p>
          )}
          {waiting && (
            <div role="status" className="mt-4">
              <p className="app-subtitle mx-auto max-w-2xl">
                {WAITING_MESSAGE}
              </p>
              {stage.gaveUp && (
                <p className="mx-auto mt-3 max-w-2xl text-base font-medium text-[#C9CBCE]">
                  This can take a minute. Check again in a moment. You will not
                  be charged twice.
                </p>
              )}
            </div>
          )}
          {stage.kind === 'error' && (
            <div
              role="alert"
              className="mt-6 rounded-xl border border-[#FF6B6B] bg-[#1A1E25] px-4 py-4 text-base font-semibold text-[#FF6B6B]"
            >
              {stage.message}
            </div>
          )}

          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            {canRetry && (
              <button
                type="button"
                onClick={() => {
                  leftForSquare.current = false;
                  setAttempt(prev => prev + 1);
                }}
                className="app-button-accent px-5 py-3"
              >
                <RotateCw size={16} />{' '}
                {stage.kind === 'waiting' ? 'Check again' : 'Try Again'}
              </button>
            )}
            {stage.kind === 'already-paid' ? (
              <Link
                to="/app/lovebot"
                className="app-button-accent px-5 py-3 no-underline"
              >
                Open LoveBot <ArrowRight size={16} />
              </Link>
            ) : (
              <Link
                to="/app/preorder"
                className="app-button-outline px-5 py-3 no-underline"
              >
                View Founder Plans <ArrowRight size={16} />
              </Link>
            )}
            <Link
              to="/app/profile"
              className="app-button-outline px-5 py-3 no-underline"
            >
              Back to profile <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CheckoutLaunch;
