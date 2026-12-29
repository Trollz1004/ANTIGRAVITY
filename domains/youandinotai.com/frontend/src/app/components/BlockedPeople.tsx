import { useEffect, useState } from 'react';

import { api } from '../../lib/api';

interface Blocked {
  blocked_user_id: string;
  display_name: string;
}

/** The people this member blocked, each with a way to undo it. */
export function BlockedPeople() {
  const [people, setPeople] = useState<Blocked[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');

  useEffect(() => {
    api
      .get<Blocked[]>('/safety/blocks')
      .then(list => setPeople(Array.isArray(list) ? list : []))
      .catch(() => setError('Your blocked list could not be loaded.'));
  }, []);

  async function unblock(person: Blocked) {
    setError('');
    setBusy(person.blocked_user_id);
    try {
      await api
        .delete(`/safety/users/${person.blocked_user_id}/block`)
        .catch(err => {
          if (err?.status !== 404) throw err; // 404: no longer blocked
        });
      setPeople(
        list =>
          list?.filter(p => p.blocked_user_id !== person.blocked_user_id) ??
          null
      );
    } catch {
      setError(`${person.display_name} is still blocked. Please try again.`);
    } finally {
      setBusy('');
    }
  }

  return (
    <section className="mb-6 rounded-xl border border-[#3A3F45] bg-[#12151A] p-6 text-[#F4F1EA]">
      <h2 className="mb-4 text-[24px] font-bold">People you blocked</h2>
      {error && (
        <p role="alert" className="mb-3 text-[18px] font-bold">
          {error}
        </p>
      )}
      {people?.length === 0 && (
        <p className="text-[18px]">You have not blocked anyone.</p>
      )}
      <ul className="space-y-3">
        {people?.map(person => (
          <li
            key={person.blocked_user_id}
            className="flex items-center justify-between gap-4 text-[18px]"
          >
            <span className="min-w-0 break-words">{person.display_name}</span>
            <button
              type="button"
              disabled={busy === person.blocked_user_id}
              onClick={() => void unblock(person)}
              className="min-h-[48px] rounded-[10px] border border-[#FFD21E] px-5 font-bold text-[#FFD21E] disabled:opacity-60"
              aria-label={`Unblock ${person.display_name}`}
            >
              Unblock
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
