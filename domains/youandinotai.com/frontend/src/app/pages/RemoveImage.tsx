import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import { api } from '../../lib/api';

interface RemovalStatus {
  request_number: string;
  status: 'open' | 'closed';
  outcome: string | null;
  received_at: string;
  due_at: string | null;
  closed_at: string | null;
}

const OUTCOMES: Record<string, string> = {
  removed: 'Done. We took it down.',
  account_hidden: 'Done. We hid the account that posted it.',
  not_found:
    'We could not find it on YouAndINotAI. If you can tell us more about where it is, please send a new request.',
  no_violation:
    'We looked and did not take it down. Email contact@youandinotai.com if you think we got this wrong.',
};

const LINK = 'text-[#FFD21E] underline';
const LABEL = 'mb-2 block text-[20px] font-bold text-[#F4F1EA]';
const CARD = 'rounded-xl border border-[#3A3F45] bg-[#12151A] p-6 sm:p-8';
const CHECK = 'flex items-start gap-4 py-3 text-[20px] leading-[1.4]';
const BOX = 'mt-1 h-7 w-7 shrink-0 accent-[#FFD21E]';

function when(value: string): string {
  return new Date(value).toLocaleString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function RemoveImage() {
  const [location, setLocation] = useState('');
  const [statement, setStatement] = useState('');
  const [contact, setContact] = useState('');
  const [fullName, setFullName] = useState('');
  const [forSomeoneElse, setForSomeoneElse] = useState(false);
  const [under18, setUnder18] = useState(false);
  const [goodFaith, setGoodFaith] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState<RemovalStatus | null>(null);

  const [number, setNumber] = useState('');
  const [found, setFound] = useState<RemovalStatus | null>(null);
  const [lookupError, setLookupError] = useState('');
  const sentRef = useRef<HTMLElement>(null);

  useEffect(() => {
    document.title = 'Remove an Intimate Picture | YouAndINotAI';
    const canonical = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]'
    );
    if (canonical) canonical.href = 'https://youandinotai.com/remove-image';
  }, []);

  useEffect(() => {
    if (!sent) return;
    // The request number must be on screen, not above it.
    sentRef.current?.scrollIntoView({ block: 'start' });
    sentRef.current?.focus({ preventScroll: true });
  }, [sent]);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    setSending(true);
    setError('');
    try {
      setSent(
        await api.post<RemovalStatus>('/safety/removal-requests', {
          full_name: fullName,
          contact,
          location,
          statement,
          for_someone_else: forSomeoneElse,
          under_18: under18,
          good_faith: goodFaith,
        })
      );
    } catch {
      setError(
        'Your request was not sent. Please try again, or email the same details to contact@youandinotai.com.'
      );
    } finally {
      setSending(false);
    }
  }

  async function check(event: React.FormEvent) {
    event.preventDefault();
    setFound(null);
    setLookupError('');
    try {
      setFound(
        await api.get<RemovalStatus>(
          `/safety/removal-requests/${encodeURIComponent(number.trim())}`
        )
      );
    } catch (err: any) {
      setLookupError(
        err?.status === 404
          ? 'We do not know that number. Please check it and try again.'
          : 'We could not check right now. Please try again in a few minutes.'
      );
    }
  }

  return (
    <div className="min-h-screen bg-[#0A0B0D] px-4 py-6 text-[#F4F1EA] sm:py-10">
      <div className="mx-auto max-w-2xl space-y-8">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center text-[18px] font-bold text-[#F4F1EA] no-underline"
        >
          YouAndINotAI
        </Link>

        <header className="space-y-4">
          <h1 className="font-display text-[36px] font-bold leading-[1.1] sm:text-[48px]">
            Remove an intimate picture
          </h1>
          <p className="text-[20px] leading-[1.5]">
            If a nude or sexual picture or video of you is on YouAndINotAI and
            you did not agree to it, tell us here. This covers real pictures and
            ones made or changed with AI.
          </p>
          <p className="text-[20px] leading-[1.5]">
            We take down pictures like that within <strong>48 hours</strong> of
            a complete request, and we look for copies. You do not need an
            account.
          </p>
        </header>

        <section className={CARD}>
          <h2 className="text-[24px] font-bold text-[#FFD21E]">
            Is the person under 18?
          </h2>
          <p className="mt-3 text-[20px] leading-[1.5]">
            Tell us below, and also use{' '}
            <a className={LINK} href="https://takeitdown.ncmec.org/">
              Take It Down
            </a>
            . It is a free service that helps get the picture off other sites
            too. You can report it to the{' '}
            <a className={LINK} href="https://report.cybertip.org/">
              CyberTipline
            </a>{' '}
            or call 1-800-843-5678.
          </p>
        </section>

        {sent ? (
          <section
            ref={sentRef}
            tabIndex={-1}
            role="status"
            className={`${CARD} border-[#FFD21E]`}
          >
            <h2 className="text-[28px] font-bold">We have your request.</h2>
            <p className="mt-4 text-[20px]">Your request number is</p>
            <p className="my-2 break-all font-mono text-[26px] font-bold text-[#FFD21E]">
              {sent.request_number}
            </p>
            <p className="text-[20px] leading-[1.5]">
              Write it down or take a screenshot. You can use it on this page to
              see what happened.
              {sent.due_at && ` We will finish by ${when(sent.due_at)}.`}
            </p>
          </section>
        ) : (
          <form onSubmit={send} className={`${CARD} space-y-7`}>
            <h2 className="text-[28px] font-bold">Send a request</h2>
            <p className="rounded-lg border-2 border-[#FFD21E] p-4 text-[20px] font-bold leading-[1.4]">
              Do not send us the picture. Just tell us where it is.
            </p>
            <div>
              <label className={LABEL} htmlFor="ri-location">
                Where is it?
              </label>
              <p id="ri-location-help" className="mb-3 text-[18px]">
                The name on the profile, the board or chat, and the date if you
                know it.
              </p>
              <textarea
                id="ri-location"
                aria-describedby="ri-location-help"
                className="app-textarea"
                style={{ fontSize: 20 }}
                rows={4}
                required
                maxLength={2000}
                value={location}
                onChange={e => setLocation(e.target.value)}
              />
            </div>
            <div>
              <label className={LABEL} htmlFor="ri-statement">
                Anything else we should know (optional)
              </label>
              <textarea
                id="ri-statement"
                className="app-textarea"
                style={{ fontSize: 20 }}
                rows={3}
                maxLength={2000}
                value={statement}
                onChange={e => setStatement(e.target.value)}
              />
            </div>
            <div>
              <label className={LABEL} htmlFor="ri-contact">
                How can we reach you? Email or phone
              </label>
              <input
                id="ri-contact"
                className="app-input"
                style={{ fontSize: 20 }}
                required
                minLength={5}
                maxLength={255}
                value={contact}
                onChange={e => setContact(e.target.value)}
              />
            </div>
            <div>
              <label className={CHECK}>
                <input
                  type="checkbox"
                  className={BOX}
                  checked={forSomeoneElse}
                  onChange={e => setForSomeoneElse(e.target.checked)}
                />
                <span>I am asking for someone who said I may.</span>
              </label>
              <label className={CHECK}>
                <input
                  type="checkbox"
                  className={BOX}
                  checked={under18}
                  onChange={e => setUnder18(e.target.checked)}
                />
                <span>The person shown is, or was, under 18.</span>
              </label>
              <label className={CHECK}>
                <input
                  type="checkbox"
                  className={BOX}
                  required
                  checked={goodFaith}
                  onChange={e => setGoodFaith(e.target.checked)}
                />
                <span>
                  I honestly believe this was posted without the consent of the
                  person shown.
                </span>
              </label>
            </div>
            <div>
              <label className={LABEL} htmlFor="ri-name">
                Your full name. Typing it is your signature.
              </label>
              <input
                id="ri-name"
                className="app-input"
                style={{ fontSize: 20 }}
                autoComplete="name"
                required
                maxLength={200}
                value={fullName}
                onChange={e => setFullName(e.target.value)}
              />
            </div>
            {error && (
              <p
                role="alert"
                className="rounded-lg border-2 border-[#FF6B6B] p-4 text-[20px] font-bold"
              >
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={sending}
              className="ds-btn-signal min-h-[60px] w-full justify-center"
              style={{ fontSize: 22 }}
            >
              {sending ? 'Sending' : 'Send request'}
            </button>
            <p className="text-[18px] leading-[1.5]">
              We use your details only to handle this request. We do not show
              your name to the member who posted the picture.
            </p>
          </form>
        )}

        <form onSubmit={check} className={`${CARD} space-y-5`}>
          <h2 className="text-[28px] font-bold">Check a request</h2>
          <div>
            <label className={LABEL} htmlFor="ri-number">
              Request number
            </label>
            <input
              id="ri-number"
              className="app-input"
              style={{ fontSize: 20 }}
              autoComplete="off"
              required
              value={number}
              onChange={e => setNumber(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="ds-btn-ghost min-h-[56px] w-full justify-center"
            style={{ fontSize: 20 }}
          >
            Check
          </button>
          {lookupError && (
            <p role="alert" className="text-[20px] font-bold">
              {lookupError}
            </p>
          )}
          {found && (
            <p role="status" className="text-[20px] font-bold leading-[1.5]">
              {found.status === 'closed'
                ? OUTCOMES[found.outcome ?? ''] || 'This request is finished.'
                : `We are working on it.${
                    found.due_at
                      ? ` We will finish by ${when(found.due_at)}.`
                      : ''
                  }`}
            </p>
          )}
        </form>

        <p className="pb-10 text-[18px] leading-[1.6]">
          You can also email{' '}
          <a className={LINK} href="mailto:contact@youandinotai.com">
            contact@youandinotai.com
          </a>
          . If you are an adult and the picture may be on other sites,{' '}
          <a className={LINK} href="https://stopncii.org/">
            StopNCII.org
          </a>{' '}
          is free. If you are in danger, call 911.
        </p>
      </div>
    </div>
  );
}
