import { useCallback, useEffect, useRef, useState } from 'react';

import { api } from '../../lib/api';
import { REPORT_REASONS, URGENCY_LEVELS } from '../components/ReportForm';

interface SafetyCase {
  id: string;
  number: string;
  kind: string;
  category: string;
  status: 'open' | 'closed';
  outcome: string | null;
  subject_user_id: string | null;
  contact: string | null;
  details: Record<string, any>;
  snapshot: Record<string, any>;
  account_hidden: boolean;
  ncmec_report_number: string | null;
  created_at: string;
  due_at: string | null;
}

interface SearchResult {
  members: {
    id: string;
    display_name: string;
    email: string;
    hidden: boolean;
    has_profile: boolean;
  }[];
  content: { type: string; id: string; title: string | null; body: string }[];
}

const KINDS: Record<string, string> = {
  removal_request: 'Remove a picture',
  user_report: 'A member was reported',
  post_report: 'A post was reported',
};

const OUTCOMES = [
  { value: 'removed', label: 'I took it down' },
  { value: 'account_hidden', label: 'I hid the account' },
  { value: 'not_found', label: 'I could not find it' },
  { value: 'no_violation', label: 'Nothing wrong with it' },
];

const DETAIL_LABELS: Record<string, string> = {
  location: 'Where it is',
  statement: 'They added',
  reason: 'Reason',
  details: 'What they wrote',
  incident_date: 'When it happened',
  urgency: 'How urgent',
  full_name: 'Asked by',
};

/** Words for the codes the report form sends; anything else shows as it is. */
function inWords(value: unknown): string {
  const known = [...REPORT_REASONS, ...URGENCY_LEVELS].find(
    option => option.value === value
  );
  return known ? known.label : String(value);
}

const PAGE = 100; // how many the API sends at a time
const BUTTON = 'ds-btn-ghost min-h-[56px] w-full justify-center';
const BIG = { fontSize: 20 };
const QUOTE =
  'whitespace-pre-wrap break-words border-l-4 border-[#3A3F45] pl-4 text-[20px]';

export default function SafetyDesk() {
  const [tab, setTab] = useState<'open' | 'closed'>('open');
  const [cases, setCases] = useState<SafetyCase[] | null>(null);
  const [error, setError] = useState('');
  const [more, setMore] = useState(false);
  // An answer for the tab the operator has left is dropped.
  const shown = useRef(tab);

  const load = useCallback(async () => {
    shown.current = tab;
    setCases(null);
    setError('');
    try {
      const first = await api.get<SafetyCase[]>(`/safety/cases?status=${tab}`);
      if (shown.current !== tab) return;
      setCases(first);
      setMore(first.length === PAGE);
    } catch (err: any) {
      if (shown.current !== tab) return;
      setError(
        err?.status === 403
          ? 'This page is only for the owner account.'
          : 'The reports could not be loaded. Please try again.'
      );
    }
  }, [tab]);

  useEffect(() => {
    void load();
  }, [load]);

  async function showMore() {
    const known = cases || [];
    setError('');
    try {
      const next = await api.get<SafetyCase[]>(
        `/safety/cases?status=${tab}&offset=${known.filter(item => item.status === tab).length}`
      );
      if (shown.current !== tab) return;
      setCases(now => {
        const seen = new Set(now?.map(item => item.id));
        return [...(now ?? []), ...next.filter(item => !seen.has(item.id))];
      });
      setMore(next.length === PAGE);
    } catch {
      if (shown.current !== tab) return;
      setError('The rest could not be loaded. Please try again.');
    }
  }

  return (
    <div className="bg-[#0A0B0D] px-4 pb-28 pt-5 text-[#F4F1EA] md:px-10">
      <div className="mx-auto max-w-3xl space-y-6">
        <h1 className="font-display text-[36px] font-bold leading-[1.1]">
          Safety reports
        </h1>
        <div className="grid grid-cols-2 gap-3">
          {(['open', 'closed'] as const).map(value => (
            <button
              key={value}
              type="button"
              aria-pressed={tab === value}
              onClick={() => setTab(value)}
              className={tab === value ? 'ds-btn-signal min-h-[56px]' : BUTTON}
              style={BIG}
            >
              {value === 'open' ? 'Waiting' : 'Finished'}
            </button>
          ))}
        </div>
        {error && (
          <p role="alert" className="text-[22px] font-bold">
            {error}
          </p>
        )}
        {!error && !cases && <p className="text-[22px]">Loading</p>}
        {cases?.length === 0 && (
          <p className="text-[26px] font-bold">
            {tab === 'open' ? 'Nothing is waiting.' : 'Nothing finished yet.'}
          </p>
        )}
        {cases?.map(item => (
          <CaseCard
            key={item.id}
            item={item}
            onChange={changed =>
              setCases(
                list =>
                  list?.map(c => (c.id === changed.id ? changed : c)) ?? list
              )
            }
          />
        ))}
        {more && (
          <button
            type="button"
            onClick={() => void showMore()}
            className={BUTTON}
            style={BIG}
          >
            Show more
          </button>
        )}
      </div>
    </div>
  );
}

function CaseCard({
  item,
  onChange,
}: {
  item: SafetyCase;
  onChange: (changed: SafetyCase) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [reportNumber, setReportNumber] = useState('');
  const childSafety = item.category === 'minor_safety';
  const open = item.status === 'open';
  const member = item.snapshot.member;
  const removedIds = new Set(
    (item.snapshot.removed || []).map((entry: any) => entry.id)
  );

  async function act(body: Record<string, unknown>) {
    setBusy(true);
    setError('');
    try {
      onChange(
        await api.post<SafetyCase>(`/safety/cases/${item.id}/actions`, body)
      );
    } catch (err: any) {
      setError(err?.message || 'That did not work. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const removeButton = (type: string, id: string) =>
    removedIds.has(id) ? (
      <p className="text-[18px] font-bold text-[#FFD21E]">Taken down</p>
    ) : (
      <button
        type="button"
        disabled={busy}
        className={BUTTON}
        style={BIG}
        onClick={() =>
          act({ action: 'remove_content', content_type: type, content_id: id })
        }
      >
        Take this down
      </button>
    );

  return (
    <article
      className={`space-y-5 rounded-xl border-2 bg-[#12151A] p-5 sm:p-7 ${
        childSafety ? 'border-[#FF6B6B]' : 'border-[#3A3F45]'
      }`}
    >
      <header className="space-y-1">
        {childSafety && (
          <p className="text-[22px] font-bold text-[#FF6B6B]">Child safety</p>
        )}
        <h2 className="text-[28px] font-bold leading-tight">
          {KINDS[item.kind] || 'Safety report'}
        </h2>
        <p className="break-all font-mono text-[18px]">{item.number}</p>
        {open && item.due_at && (
          <p className="text-[22px] font-bold text-[#FFD21E]">
            Finish by{' '}
            {new Date(item.due_at).toLocaleString(undefined, {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
            })}
          </p>
        )}
      </header>

      <dl className="space-y-3 text-[20px]">
        {Object.entries(DETAIL_LABELS).map(([key, label]) =>
          item.details[key] ? (
            <div key={key}>
              <dt className="font-bold">{label}</dt>
              <dd className="whitespace-pre-wrap break-words">
                {inWords(item.details[key])}
              </dd>
            </div>
          ) : null
        )}
        {item.contact && (
          <div>
            <dt className="font-bold">Reach them at</dt>
            <dd className="break-words">{item.contact}</dd>
          </div>
        )}
        {member && (
          <div>
            <dt className="font-bold">Reported member</dt>
            <dd className="break-words">
              {member.display_name} ({member.email})
            </dd>
          </div>
        )}
      </dl>

      {(item.snapshot.posts || []).map((entry: any) => (
        <div key={entry.id} className="space-y-3">
          <p className={QUOTE}>
            <strong>{entry.title}</strong>
            {'\n'}
            {entry.body}
          </p>
          {open && removeButton('post', entry.id)}
        </div>
      ))}

      {item.snapshot.messages?.length > 0 && (
        <details open={childSafety} className="text-[20px]">
          <summary className="min-h-[44px] cursor-pointer font-bold">
            Messages between them ({item.snapshot.messages.length})
          </summary>
          <div className="mt-3 space-y-4">
            {item.snapshot.messages.map((entry: any) => (
              <div key={entry.id} className="space-y-2">
                <p className="text-[18px] font-bold">
                  {entry.from_reported_member
                    ? 'Reported member'
                    : 'Person who reported'}
                </p>
                <p className={QUOTE}>{entry.content}</p>
                {open &&
                  entry.from_reported_member &&
                  removeButton('message', entry.id)}
              </div>
            ))}
          </div>
        </details>
      )}

      {childSafety && (
        <section className="space-y-4 rounded-lg border-2 border-[#FF6B6B] p-4 text-[20px]">
          <p>
            If this shows or describes sexual abuse of a child, or someone
            trying to get a child to do sexual things, the law says to report it
            as soon as you can. Do not copy or send the picture to anyone else.
          </p>
          <a
            href="https://report.cybertip.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="ds-btn-signal min-h-[56px] w-full justify-center"
            style={BIG}
          >
            Report to NCMEC
          </a>
          {item.ncmec_report_number ? (
            <p className="font-bold">
              Reported. Number {item.ncmec_report_number}. We keep the records
              for a year.
            </p>
          ) : (
            open && (
              <form
                className="space-y-3"
                onSubmit={event => {
                  event.preventDefault();
                  void act({
                    action: 'record_ncmec_report',
                    report_number: reportNumber,
                  });
                }}
              >
                <label className="block font-bold">
                  Report number from NCMEC
                  <input
                    className="app-input mt-2"
                    style={BIG}
                    required
                    maxLength={64}
                    value={reportNumber}
                    onChange={event => setReportNumber(event.target.value)}
                  />
                </label>
                <button
                  type="submit"
                  disabled={busy}
                  className={BUTTON}
                  style={BIG}
                >
                  Save the number
                </button>
              </form>
            )
          )}
        </section>
      )}

      {item.account_hidden ? (
        <button
          type="button"
          disabled={busy}
          className={BUTTON}
          style={BIG}
          onClick={() => act({ action: 'restore_account' })}
        >
          Show this account again
        </button>
      ) : (
        open &&
        item.subject_user_id && (
          <button
            type="button"
            disabled={busy}
            className={BUTTON}
            style={BIG}
            onClick={() => act({ action: 'hide_account' })}
          >
            Hide this account
          </button>
        )
      )}

      {open && <Finder busy={busy} act={act} removeButton={removeButton} />}

      {error && (
        <p role="alert" className="text-[20px] font-bold text-[#FF6B6B]">
          {error}
        </p>
      )}

      {open ? (
        <section className="space-y-3">
          <h3 className="text-[22px] font-bold">Finish this report</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {OUTCOMES.map(outcome => (
              <button
                key={outcome.value}
                type="button"
                disabled={busy}
                className={BUTTON}
                style={BIG}
                onClick={() => act({ action: 'close', outcome: outcome.value })}
              >
                {outcome.label}
              </button>
            ))}
          </div>
        </section>
      ) : (
        <p role="status" className="text-[22px] font-bold text-[#FFD21E]">
          Finished:{' '}
          {OUTCOMES.find(outcome => outcome.value === item.outcome)?.label}
        </p>
      )}
    </article>
  );
}

function Finder({
  busy,
  act,
  removeButton,
}: {
  busy: boolean;
  act: (body: Record<string, unknown>) => Promise<void>;
  removeButton: (type: string, id: string) => React.ReactNode;
}) {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<SearchResult | null>(null);
  const [error, setError] = useState('');

  async function find(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    try {
      setResult(
        await api.get<SearchResult>(
          `/safety/cases/search?q=${encodeURIComponent(query)}`
        )
      );
    } catch {
      setError('The search did not work. Please try again.');
    }
  }

  return (
    <details className="text-[20px]">
      <summary className="min-h-[44px] cursor-pointer font-bold">
        Find a member or a post
      </summary>
      <form onSubmit={find} className="mt-3 space-y-3">
        <label className="block">
          Name, email or words in the post
          <input
            className="app-input mt-2"
            style={BIG}
            required
            minLength={2}
            maxLength={200}
            value={query}
            onChange={event => setQuery(event.target.value)}
          />
        </label>
        <button type="submit" className={BUTTON} style={BIG}>
          Find
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
      {result && result.members.length + result.content.length === 0 && (
        <p className="mt-4 font-bold">Nothing found.</p>
      )}
      <div className="mt-4 space-y-6">
        {result?.members.map(member => (
          <div key={member.id} className="space-y-3">
            <p className="break-words font-bold">
              {member.display_name} ({member.email})
              {member.hidden && ' is hidden'}
            </p>
            {!member.hidden && (
              <button
                type="button"
                disabled={busy}
                className={BUTTON}
                style={BIG}
                onClick={() =>
                  act({ action: 'hide_account', user_id: member.id })
                }
              >
                Hide this account
              </button>
            )}
            {member.has_profile && (
              <button
                type="button"
                disabled={busy}
                className={BUTTON}
                style={BIG}
                onClick={() =>
                  act({
                    action: 'remove_content',
                    content_type: 'photos',
                    content_id: member.id,
                  })
                }
              >
                Take down their photos
              </button>
            )}
          </div>
        ))}
        {result?.content.map(entry => (
          <div key={entry.id} className="space-y-3">
            <p className={QUOTE}>
              {entry.title && <strong>{`${entry.title}\n`}</strong>}
              {entry.body}
            </p>
            {removeButton(entry.type, entry.id)}
          </div>
        ))}
      </div>
    </details>
  );
}
