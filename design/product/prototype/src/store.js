// Device-local persistence (FR-59): only per-question status and preferences, with a schema version (NFR-36).
// Falls back to memory with a warning when storage is unavailable (FR-62).
const KEY = 'lid-proto-v1', SCHEMA = 1, FLAGS = 'lid-proto-flags';
export const empty = () => ({ schema: SCHEMA, prefs: { land: null, lang: 'de' }, status: {} });

export function protoFlags() { try { return JSON.parse(localStorage.getItem(FLAGS) || '{}'); } catch { return {}; } }
export function setProtoFlag(k, v) { try { const f = protoFlags(); f[k] = v; localStorage.setItem(FLAGS, JSON.stringify(f)); } catch {} }

export function load() {
  const flags = protoFlags();
  let available = true;
  try { const t = '__t'; localStorage.setItem(t, t); localStorage.removeItem(t); } catch { available = false; }
  if (flags.blockStorage) available = false;
  if (!available) return { data: empty(), available: false, wasReset: false };
  const raw = localStorage.getItem(KEY);
  if (!raw) return { data: empty(), available: true, wasReset: false };
  try {
    const d = JSON.parse(raw);
    if (!d || d.schema !== SCHEMA || typeof d.status !== 'object' || !d.prefs) throw new Error('bad');
    return { data: d, available: true, wasReset: false };
  } catch {
    localStorage.removeItem(KEY);
    return { data: empty(), available: true, wasReset: true };
  }
}
export function save(data, available) { if (!available) return; try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {} }
export function wipe() { try { localStorage.removeItem(KEY); } catch {} }
export function corrupt() { try { localStorage.setItem(KEY, '{"schema":1,"prefs":'); } catch {} }
