// In-memory, stale-while-revalidate cache for GET /api/marketing/plans.
//
// The answer is built from many files and then redacted for streaming. A caller used to wait for
// the whole build every time, which on the T5500 took about seven seconds and tripped the
// keepalive's eight-second probe. Now a caller gets the last built answer at once; when that
// answer is older than ttlMs, one background rebuild refreshes it. Nothing is written to disk.
//
//  - Two callers at once share one build.
//  - A rebuild that throws is logged and the last good answer keeps being served.
//  - invalidate() marks the answer out of date after a write, so the next reader waits for a fresh build
//    (and still falls back to the old answer if that build throws).
//  - keyOf() ties an answer to the redaction it was made with: when the key changes (a secret was
//    rotated), the old body is not trusted and the caller waits for a fresh build, falling back to
//    the old body only if that build throws.

const defaultSchedule = (fn) => {
  setImmediate(fn);
};

export function createMarketingPlansCache({
  build,
  ttlMs = 20_000,
  now = Date.now,
  keyOf = () => '',
  onError = (err) => console.error(`[mission-os] marketing plans rebuild failed: ${errorLine(err)}`),
  schedule = defaultSchedule,
} = {}) {
  if (typeof build !== 'function') throw new TypeError('createMarketingPlansCache requires a build function');

  let entry = null; // { body, builtAt, key, generation }
  let inflight = null; // { promise, generation }: the build in progress, shared by every caller
  let generation = 0; // bumped by invalidate(); an answer built before the bump counts as out of date

  function startBuild({ deferred }) {
    if (inflight && inflight.generation === generation) return inflight.promise;
    const startedGeneration = generation;
    const promise = new Promise((resolve, reject) => {
      const go = () => {
        try {
          const key = keyOf();
          const body = build();
          resolve({ body, builtAt: now(), key, generation: startedGeneration });
        } catch (err) {
          reject(err);
        }
      };
      if (deferred) schedule(go);
      else go();
    })
      .then((built) => {
        // Keep it unless a newer answer is already stored.
        if (!entry || entry.generation <= built.generation) entry = built;
        return built;
      })
      .finally(() => {
        if (inflight && inflight.promise === promise) inflight = null;
      });
    inflight = { promise, generation: startedGeneration };
    return promise;
  }

  /** Resolves to { body, builtAt, stale }. Rejects only when there is no answer at all to serve. */
  async function get() {
    const key = keyOf();
    if (entry && entry.key === key && entry.generation === generation) {
      if (now() - entry.builtAt < ttlMs) return { ...entry, stale: false };
      // Older than ttlMs: answer now from memory, refresh in the background.
      startBuild({ deferred: true }).catch(onError);
      return { ...entry, stale: true };
    }
    // No answer yet, a write happened since it was built, or its redaction is out of date: wait for
    // a fresh build, and fall back to the previous answer only if that build throws.
    const previous = entry;
    try {
      const built = await startBuild({ deferred: false });
      return { ...built, stale: false };
    } catch (err) {
      onError(err);
      if (previous) return { ...previous, stale: true };
      throw err;
    }
  }

  /** Call after anything that changes the answer's inputs; the next get() rebuilds before answering. */
  function invalidate() {
    generation += 1;
  }

  return { get, invalidate };
}

function errorLine(err) {
  const msg = err && typeof err === 'object' && typeof err.message === 'string' ? err.message : String(err);
  return msg.split(/\r?\n/)[0].slice(0, 240);
}
