// The book of the Carmel: the names of those who reached the end, with the
// day they did. No scores, no times, no order of merit.
//
// With REMOTE left empty the book is kept in this browser only. To share it
// between all players, fill in a Supabase project's address and its public
// ("anon" or "publishable") key. Never put a service-role key here: this file
// is public.

export const REMOTE = { url: '', key: '' };

export interface Entry { name: string; date: string } // date as 2026-11-28

const KEY = 'nada-book-v1';
const NAME = /^[\p{L} .'-]{1,24}$/u;

/** A name as it will be written, or null if it cannot go in the book. */
export function cleanName(raw: string): string | null {
  const name = raw.trim().replace(/\s+/g, ' ');
  return NAME.test(name) ? name : null;
}

const isEntry = (e: unknown): e is Entry => typeof e === 'object' && e !== null
  && cleanName(String((e as Entry).name)) !== null && /^\d{4}-\d{2}-\d{2}$/.test(String((e as Entry).date));

function local(): Entry[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(stored) ? stored.filter(isEntry).slice(0, 200) : [];
  } catch {
    return [];
  }
}

const shared = () => REMOTE.url !== '' && REMOTE.key !== '';
const headers = () => ({ apikey: REMOTE.key, Authorization: `Bearer ${REMOTE.key}`, 'Content-Type': 'application/json' });

/** Newest first. Falls back to this device's book if the shared one cannot be reached. */
export async function readBook(): Promise<{ entries: Entry[]; shared: boolean }> {
  if (shared()) {
    try {
      const res = await fetch(`${REMOTE.url}/rest/v1/book?select=name,finished_on&order=id.desc&limit=200`, { headers: headers() });
      if (res.ok) {
        const rows: unknown = await res.json();
        if (Array.isArray(rows)) {
          const entries = rows.map((r) => ({ name: String((r as { name: unknown }).name), date: String((r as { finished_on: unknown }).finished_on) })).filter(isEntry);
          return { entries, shared: true };
        }
      }
    } catch { /* offline or blocked: show the local book */ }
  }
  return { entries: local(), shared: false };
}

/** Writes a name. 'written' only if somewhere really kept it. */
export async function signBook(raw: string): Promise<'written' | 'invalid' | 'failed'> {
  const name = cleanName(raw);
  if (!name) return 'invalid';
  let kept = false;
  const entry: Entry = { name, date: new Date().toISOString().slice(0, 10) };
  try { localStorage.setItem(KEY, JSON.stringify([entry, ...local()].slice(0, 200))); kept = true; } catch { /* private mode or full */ }
  if (shared()) {
    try {
      const res = await fetch(`${REMOTE.url}/rest/v1/book`, { method: 'POST', headers: headers(), body: JSON.stringify({ name }) });
      kept ||= res.ok;
    } catch { /* the local copy, if any, still counts */ }
  }
  return kept ? 'written' : 'failed';
}
