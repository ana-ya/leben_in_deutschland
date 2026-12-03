// FR-82 topic review file: `| ID | Proposed topic | Owner decision |`, by question ID only.
// Parser plus the correspondence, decision and override-consistency checks (FR-7, FR-82). Pure.
// Errors and check results name rows and IDs, never the text of a cell (it might be content).
import { topicMappingEntrySchema } from "./schema.ts";
import { TOPIC_KEYS, isTopicKey } from "./topics.ts";
import type { CheckResult } from "./types.ts";

export interface ReviewRow {
  id: string;
  proposed: string;
  /** A topic key, or "" when the owner has not decided yet. */
  decision: string;
}

export interface ParsedReview {
  rows: ReviewRow[];
  errors: string[];
}

const HEADER = ["ID", "Proposed topic", "Owner decision"];
const ID_RE = /^(G-\d{3}|[A-Z]{2}-\d{2})$/;

const cellsOf = (line: string): string[] | undefined => {
  const t = line.trim();
  if (!t.startsWith("|")) return undefined;
  const cells = t.split("|").slice(1);
  if (cells.length && cells[cells.length - 1].trim() === "") cells.pop();
  return cells.map((c) => c.trim());
};

const isSeparator = (cells: string[]) => cells.length > 0 && cells.every((c) => /^:?-{3,}:?$/.test(c));

export function parseTopicReview(markdown: string): ParsedReview {
  const rows: ReviewRow[] = [];
  const errors: string[] = [];
  const lines = markdown.split(/\r?\n/);
  let inTable = false;
  let sawHeader = false;
  lines.forEach((line, i) => {
    const lineNo = i + 1;
    const cells = cellsOf(line);
    if (!cells) {
      inTable = false;
      return;
    }
    if (!inTable) {
      // A new table starts: its first row is the header.
      inTable = true;
      if (cells.length === HEADER.length && cells.every((c, k) => c.toLowerCase() === HEADER[k].toLowerCase())) {
        if (sawHeader) errors.push(`line ${lineNo}: a second review table; keep one table`);
        sawHeader = true;
      } else {
        errors.push(`line ${lineNo}: the table header must be exactly | ${HEADER.join(" | ")} | (found ${cells.length} column(s))`);
      }
      return;
    }
    if (isSeparator(cells)) return;
    if (cells.length !== HEADER.length) {
      errors.push(`line ${lineNo}: a review row has ${cells.length} cells; only ID, proposed topic and owner decision are allowed`);
      return;
    }
    const [id, proposed, decision] = cells;
    let ok = true;
    if (!ID_RE.test(id)) {
      errors.push(`line ${lineNo}: the first cell is not a question ID like G-001`);
      ok = false;
    }
    if (!isTopicKey(proposed)) {
      errors.push(`line ${lineNo}${ID_RE.test(id) ? ` (${id})` : ""}: the proposed topic must be one of ${TOPIC_KEYS.join(", ")}`);
      ok = false;
    }
    if (decision !== "" && !isTopicKey(decision)) {
      errors.push(`line ${lineNo}${ID_RE.test(id) ? ` (${id})` : ""}: the owner decision must be one of ${TOPIC_KEYS.join(", ")} or empty`);
      ok = false;
    }
    if (ok) rows.push({ id, proposed, decision });
  });
  if (!sawHeader) errors.push(`no review table found: expected the header | ${HEADER.join(" | ")} |`);
  return { rows, errors };
}

const uniq = (xs: string[]) => [...new Set(xs)];
const result = (name: string, expected: string, actual: string, ids: string[]): CheckResult => ({
  name,
  expected,
  actual,
  status: ids.length ? "fail" : "pass",
  ids: uniq(ids),
});

/** Flagged mapping entries ↔ review rows 1:1, every decision made, every decision reflected. */
export function checkTopicReview(mapping: unknown, rows: readonly ReviewRow[]): CheckResult[] {
  const entries: { id: string; topic: string; flag: string }[] = [];
  const formatIds: string[] = [];
  const raw = typeof mapping === "object" && mapping !== null ? (mapping as { entries?: unknown }).entries : undefined;
  if (!Array.isArray(raw)) formatIds.push("topic-mapping.json");
  else
    raw.forEach((e, i) => {
      const r = topicMappingEntrySchema.safeParse(e);
      if (r.success) entries.push(r.data);
      else {
        const id = (e as { id?: unknown })?.id;
        formatIds.push(typeof id === "string" && ID_RE.test(id) ? id : `entry #${i + 1}`);
      }
    });

  const flagged = entries.filter((e) => e.flag !== "none");
  const flaggedIds = new Set(flagged.map((e) => e.id));
  const rowCount = new Map<string, number>();
  for (const r of rows) rowCount.set(r.id, (rowCount.get(r.id) ?? 0) + 1);

  const correspondence = [
    ...formatIds,
    ...flagged.filter((e) => rowCount.get(e.id) !== 1).map((e) => e.id), // missing or duplicated row
    ...rows.filter((r) => !flaggedIds.has(r.id)).map((r) => r.id), // row for an unflagged or unknown ID
  ];
  const undecided = rows.filter((r) => r.decision === "").map((r) => r.id);
  const byId = new Map(entries.map((e) => [e.id, e]));
  const stale = rows.filter((r) => r.decision !== "" && byId.get(r.id) !== undefined && byId.get(r.id)!.topic !== r.decision).map((r) => r.id);

  return [
    result("topic review rows match flagged entries", `1 row per flagged entry, none for unflagged IDs`, `${flagged.length} flagged, ${rows.length} rows`, correspondence),
    result("topic review decisions made", "every review row has an owner decision", `${rows.length - undecided.length} of ${rows.length} decided`, undecided),
    result("topic review decisions in the mapping", "the mapping topic equals the owner decision", `${stale.length} stale`, stale),
  ];
}
