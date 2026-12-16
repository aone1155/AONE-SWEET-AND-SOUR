// In-memory Firestore used by the Node tests. It reproduces the behaviours that matter for ordering:
// transactions are optimistic (a transaction whose reads changed before commit is retried), writes are
// all-or-nothing, and failures can be injected before or after the commit.
export class MockTimestamp {
  constructor(ms) { this.ms = ms; }
  static now() { return new MockTimestamp(Date.now()); }
  static fromDate(d) { return new MockTimestamp(d.getTime()); }
  toDate() { return new Date(this.ms); }
  toMillis() { return this.ms; }
}
const clone = v => JSON.parse(JSON.stringify(v, (k, x) => (x instanceof MockTimestamp ? { __ts: x.ms } : x)), (k, x) => (x && typeof x === 'object' && '__ts' in x ? new MockTimestamp(x.__ts) : x));

export function createMockFirestore() {
  const store = new Map();                    // path -> { data, version }
  const log = { commits: 0, retries: 0 };
  const hooks = { beforeCommit: null, afterCommit: null, delay: () => 0 };
  const db = { __mock: true };
  const doc = (_db, ...parts) => ({ path: parts.join('/'), id: parts[parts.length - 1] });
  const collection = (_db, ...parts) => ({ coll: parts.join('/') });
  const snapOf = (path) => {
    const e = store.get(path);
    return { id: path.split('/').pop(), exists: () => !!e, data: () => (e ? clone(e.data) : undefined), _v: e ? e.version : 0 };
  };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function getDoc(ref) { await wait(hooks.delay()); return snapOf(ref.path); }
  async function getDocs(c) {
    const docs = [...store.keys()].filter(p => p.startsWith(c.coll + '/') && !p.slice(c.coll.length + 1).includes('/')).map(p => snapOf(p));
    return { size: docs.length, docs, forEach: cb => docs.forEach(cb) };
  }
  async function runTransaction(_db, fn, maxAttempts = 12) {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const reads = new Map(), writes = [];
      const tx = {
        async get(ref) { await wait(hooks.delay()); const s = snapOf(ref.path); reads.set(ref.path, s._v); return s; },
        set(ref, data) { writes.push({ op: 'set', path: ref.path, data: clone(data) }); },
        update(ref, patch) { writes.push({ op: 'update', path: ref.path, data: clone(patch) }); },
        delete(ref) { writes.push({ op: 'delete', path: ref.path }); }
      };
      const result = await fn(tx);
      if (hooks.beforeCommit) await hooks.beforeCommit(writes);        // may throw (nothing applied)
      let conflict = false;                                            // -- commit (synchronous = atomic) --
      for (const [p, v] of reads) if ((store.get(p)?.version || 0) !== v) conflict = true;
      if (conflict) { log.retries++; continue; }
      const staged = new Map(store);
      for (const w of writes) {
        const cur = staged.get(w.path);
        if (w.op === 'set') staged.set(w.path, { data: w.data, version: (cur?.version || 0) + 1 });
        else if (w.op === 'update') { if (!cur) throw Object.assign(new Error('NOT_FOUND ' + w.path), { code: 'not-found' }); staged.set(w.path, { data: { ...cur.data, ...w.data }, version: cur.version + 1 }); }
        else staged.delete(w.path);
      }
      store.clear(); staged.forEach((v, k) => store.set(k, v));
      log.commits++;
      if (hooks.afterCommit) await hooks.afterCommit(writes);          // may throw: commit happened, client never learns
      return result;
    }
    throw Object.assign(new Error('too much contention'), { code: 'aborted' });
  }
  return { fb: { db, doc, collection, getDoc, getDocs, runTransaction, Timestamp: MockTimestamp }, store, hooks, log,
    seed(path, data) { store.set(path, { data: clone(data), version: 1 }); },
    read(path) { return store.get(path) ? clone(store.get(path).data) : undefined; },
    list(prefix) { return [...store.keys()].filter(p => p.startsWith(prefix + '/')); } };
}
