import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Banknote,
  CreditCard,
  QrCode,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { api } from '../../lib/api';
import {
  checkoutKeyFor,
  createPayLock,
  errorStatus,
  goToCheckout,
} from '../../lib/checkoutSession';

type Rail = 'square' | 'paypal' | 'paypal_qr' | 'cashapp';

const RAIL_NAMES: Record<Rail, string> = {
  square: 'Square',
  paypal: 'PayPal',
  paypal_qr: 'PayPal',
  cashapp: 'Cash App',
};

/** Public PayPal managed QR links decoded from Telegram screenshots 2026-08-04 */
export const PAYPAL_QR = {
  primary: {
    label: 'Joshua Coleman',
    href: 'https://www.paypal.com/qrcodes/managed/f5e4ef25-cf72-45e5-b093-21263d76eeec',
    image: '/payments/paypal-joshua-coleman-qr.jpg',
  },
  tipJar: {
    label: 'Tip Jar',
    href: 'https://www.paypal.com/qrcodes/managed/e1b0e1e7-ff93-4173-92ac-c2a2c23795ca',
    image: '/payments/paypal-tip-jar-qr.jpg',
  },
} as const;

/**
 * Multi-rail checkout picker for live Founder Plans.
 * Square = primary (live). PayPal API + QR / Cash App.
 * STRIPE IS HARD-BANNED on dating surface.
 */
export function PayMethods() {
  const [rail, setRail] = useState<Rail>('square');
  const [tier, setTier] = useState('founding_member');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [alreadyPaid, setAlreadyPaid] = useState(false);
  const [qrWhich, setQrWhich] = useState<'primary' | 'tipJar'>('primary');
  // Taken on the first click, before React re-renders the button, so a double
  // click can never start two checkouts. It stays held while the page leaves.
  const payLock = useRef(createPayLock());

  // Coming back with the browser's Back button restores this page from the
  // back-forward cache with the button still locked; unlock it then.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        payLock.current.release();
        setBusy(false);
      }
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  const launch = async () => {
    if (!payLock.current.tryAcquire()) return;
    let leaving = false;
    setBusy(true);
    setMsg('');
    setAlreadyPaid(false);
    try {
      if (rail === 'paypal_qr') {
        window.open(PAYPAL_QR[qrWhich].href, '_blank', 'noopener,noreferrer');
        setMsg(
          'Opened PayPal QR link. Prefer Square for account-bound memberships.'
        );
        return;
      }
      if (rail === 'square') {
        const res = await api.post<{ checkout_url: string }>(
          '/billing/checkout-link',
          {
            tier,
            idempotency_key: checkoutKeyFor(tier),
          }
        );
        leaving = true;
        goToCheckout(res.checkout_url);
        return;
      }
      if (rail === 'paypal') {
        try {
          const res = await api.post<{ approve_url: string }>(
            '/billing/paypal/create-order',
            {
              tier,
            }
          );
          leaving = true;
          goToCheckout(res.approve_url);
          return;
        } catch {
          // API not configured — fall through to managed QR
          window.open(PAYPAL_QR.primary.href, '_blank', 'noopener,noreferrer');
          setMsg(
            'PayPal API not configured — opened Joshua Coleman QR receive link instead.'
          );
          return;
        }
      }
      if (rail === 'cashapp') {
        // Same key as the Square rail: the API answers both with the one link.
        const res = await api.post<{ checkout_url: string }>(
          '/billing/cashapp/checkout',
          {
            tier,
            idempotency_key: checkoutKeyFor(tier),
          }
        );
        leaving = true;
        goToCheckout(res.checkout_url);
        return;
      }
    } catch (err: any) {
      if (errorStatus(err) === 409) {
        setAlreadyPaid(true);
      }
      setMsg(err?.message || 'Checkout unavailable for this rail right now.');
    } finally {
      // Keep the button locked while the browser leaves for checkout.
      if (!leaving) {
        payLock.current.release();
        setBusy(false);
      }
    }
  };

  const rails: {
    id: Rail;
    name: string;
    icon: typeof CreditCard;
    note: string;
  }[] = [
    {
      id: 'square',
      name: 'Square',
      icon: CreditCard,
      note: 'Primary · cards + Apple/Google Pay via Square',
    },
    {
      id: 'paypal',
      name: 'PayPal checkout',
      icon: Wallet,
      note: 'API order when env set · else QR receive link',
    },
    {
      id: 'paypal_qr',
      name: 'PayPal QR',
      icon: QrCode,
      note: 'Scan. Pay. Go. · Joshua Coleman + Tip Jar',
    },
    {
      id: 'cashapp',
      name: 'Cash App',
      icon: Banknote,
      note: 'Cash App Business / Square Cash App rail',
    },
  ];

  const activeQr = PAYPAL_QR[qrWhich];

  return (
    <div className="km-page mx-auto max-w-lg px-4 py-5">
      <div className="mb-2 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-[var(--km-accent)]">
        Payments · Founder Plans
      </div>
      <h1 className="text-2xl font-semibold">Checkout rails</h1>
      <p className="mt-2 text-sm text-[var(--km-muted)]">
        Dating surface uses Square, PayPal, and Cash App Business for live
        Founder Plans.
        <span className="font-semibold text-[#f87171]">
          {' '}
          Stripe is not used here.
        </span>
      </p>

      <section className="km-card km-card-glow mt-5 p-4">
        <div className="flex items-center gap-2 font-semibold">
          <ShieldCheck size={18} className="text-emerald-400" />
          <span>$1 Bot-Shield Human Check</span>
        </div>
        <p className="mt-1 text-sm text-[var(--km-muted)]">
          Unverified members must complete the $1 Bot-Shield liveness and
          payment check first to activate their verified badge and unlock member
          routes. Subscription tiers below do not replace Bot-Shield
          verification.
        </p>
        <Link
          to="/app/verify"
          className="km-btn-gradient mt-3 inline-flex w-full justify-center no-underline text-sm"
        >
          Start $1 Bot-Shield Human Check
        </Link>
      </section>

      <div className="mt-5 grid gap-2">
        {rails.map(r => (
          <button
            key={r.id}
            type="button"
            onClick={() => setRail(r.id)}
            className={`km-card flex items-center gap-3 p-4 text-left transition ${
              rail === r.id ? 'ring-1 ring-[var(--km-accent)]' : ''
            }`}
          >
            <r.icon size={20} className="text-[var(--km-accent)]" />
            <div>
              <div className="font-semibold">{r.name}</div>
              <div className="text-xs text-[var(--km-muted)]">{r.note}</div>
            </div>
          </button>
        ))}
      </div>

      {rail === 'paypal_qr' && (
        <section className="km-card km-card-glow mt-5 p-4">
          <div className="mb-3 flex gap-2">
            <button
              type="button"
              className={`km-pill flex-1 ${qrWhich === 'primary' ? 'ring-1 ring-[var(--km-accent)]' : ''}`}
              onClick={() => setQrWhich('primary')}
            >
              PayPal
            </button>
            <button
              type="button"
              className={`km-pill flex-1 ${qrWhich === 'tipJar' ? 'ring-1 ring-[var(--km-accent)]' : ''}`}
              onClick={() => setQrWhich('tipJar')}
            >
              Tip Jar
            </button>
          </div>
          <div className="text-center text-sm font-semibold">
            {activeQr.label}
          </div>
          <img
            src={activeQr.image}
            alt={`${activeQr.label} PayPal QR`}
            className="mx-auto mt-3 max-h-80 w-auto rounded-2xl border border-[var(--km-border)]"
          />
          <a
            href={activeQr.href}
            target="_blank"
            rel="noreferrer"
            className="km-btn-ghost mt-3 w-full justify-center no-underline text-sm"
          >
            Open PayPal link
          </a>
          <p className="mt-2 text-center text-xs text-[var(--km-muted)]">
            Scan. Pay. Go.
          </p>
        </section>
      )}

      {rail !== 'paypal_qr' && (
        <label className="mt-5 block text-xs text-[var(--km-muted)]">
          Founder Plans tier
          <select
            className="km-input mt-1"
            value={tier}
            onChange={e => setTier(e.target.value)}
          >
            <option value="founding_member">Founding Member $14.99/mo</option>
            <option value="3_month">3-Month $39.99</option>
            <option value="12_month">12-Month $99.99</option>
            <option value="royalty">Elite Card $2,500</option>
          </select>
        </label>
      )}

      <button
        type="button"
        disabled={busy}
        aria-busy={busy}
        onClick={() => void launch()}
        className="km-btn-gradient mt-5 w-full justify-center disabled:cursor-wait disabled:opacity-80"
      >
        {busy
          ? `Opening secure ${RAIL_NAMES[rail]} checkout…`
          : rail === 'paypal_qr'
            ? `Open ${activeQr.label} PayPal`
            : `Pay with ${rail}`}
      </button>

      {msg && (
        <div
          role={alreadyPaid ? 'status' : 'alert'}
          className="mt-4 rounded-2xl border border-[var(--km-border)] bg-[var(--km-surface-2)] px-4 py-3 text-sm"
        >
          {alreadyPaid && (
            <p className="font-semibold text-[var(--km-text)]">
              You already paid for this plan.
            </p>
          )}
          <p className={alreadyPaid ? 'mt-1' : undefined}>{msg}</p>
        </div>
      )}

      <div className="km-card mt-6 flex gap-3 p-4 text-sm text-[var(--km-muted)]">
        <ShieldCheck className="shrink-0 text-emerald-400" size={18} />
        <div>
          Account-bound sessions for Square stay linked to your login email.
          Affiliate traffic must enter via{' '}
          <a
            className="text-[var(--km-accent)] underline"
            href="https://youandinotai.com/?ref=clean-repo"
          >
            the public landing
          </a>
          . PayPal QRs are receive links for soft-open / tips; memberships
          prefer Square.
        </div>
      </div>

      <Link
        to="/app/preorder"
        className="km-btn-ghost mt-4 inline-flex no-underline"
      >
        Back to Founder Plans
      </Link>
    </div>
  );
}

export default PayMethods;
