// FR-84 source verification. The single record of truth is docs/input/sources/README.md (file
// names, SHA-256 hashes, the BAMF URL and the answer PDF's publisher). Pure: the file probe is injected.
import { hashMismatchMessage, missingSourceMessage } from "./messages.ts";

export interface SourceSpec {
  catalogue: { file: string; sha256: string; url: string };
  answers: { file: string; sha256: string; publisher: string };
}

export type Probe = (file: string) => { sha256: string } | null;

export const SOURCES_DIR = "docs/input/sources";

function sections(markdown: string): string[] {
  return markdown.split(/^## /m).slice(1);
}

const LOCAL_FILE = /\|\s*Local file\s*\|\s*`docs\/input\/sources\/([^`/]+\.pdf)`/i;
const SHA256 = /\|\s*sha256\s*\|\s*`([0-9a-f]{64})`/i;
const PUBLIC_SOURCE = /\|\s*Public source\s*\|\s*(https:\/\/\S+?)\s*\|/i;
const PUBLISHER = /\|\s*Publisher\s*\|\s*\**\s*([A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[a-z]{2,})/i;

/** Parses the sources README. Throws (a setup error) when the tables cannot be found. */
export function parseSourcesReadme(markdown: string): SourceSpec {
  const secs = sections(markdown);
  const cat = secs.find((s) => PUBLIC_SOURCE.test(s) && LOCAL_FILE.test(s));
  const ans = secs.find((s) => PUBLISHER.test(s) && LOCAL_FILE.test(s));
  const missing: string[] = [];
  if (!cat) missing.push("the catalogue table (Public source, Local file, sha256)");
  if (!ans) missing.push("the answer PDF table (Local file, sha256, Publisher)");
  const field = (sec: string | undefined, re: RegExp, what: string) => {
    const m = sec ? re.exec(sec) : null;
    if (sec && !m) missing.push(what);
    return m?.[1] ?? "";
  };
  const spec: SourceSpec = {
    catalogue: { file: field(cat, LOCAL_FILE, "catalogue Local file"), sha256: field(cat, SHA256, "catalogue sha256").toLowerCase(), url: field(cat, PUBLIC_SOURCE, "catalogue Public source") },
    answers: { file: field(ans, LOCAL_FILE, "answer PDF Local file"), sha256: field(ans, SHA256, "answer PDF sha256").toLowerCase(), publisher: field(ans, PUBLISHER, "answer PDF Publisher") },
  };
  if (missing.length) {
    throw new Error(`the sources README does not record the source files: missing ${missing.join("; ")}`);
  }
  return spec;
}

export type SourceKind = "catalogue" | "answers";

/**
 * Checks the source files (default both); every failure is collected so both files can be reported at
 * once. `content:check` verifies the catalogue only (F11: one verification for both CLIs).
 */
export function verifySources(spec: SourceSpec, probe: Probe, which: readonly SourceKind[] = ["catalogue", "answers"]): { ok: boolean; messages: string[] } {
  const messages: string[] = [];
  const files = [
    { kind: "catalogue", file: spec.catalogue.file, sha256: spec.catalogue.sha256, obtainFrom: spec.catalogue.url },
    { kind: "answers", file: spec.answers.file, sha256: spec.answers.sha256, obtainFrom: spec.answers.publisher },
  ].filter((f) => which.includes(f.kind as SourceKind));
  for (const f of files) {
    const targetPath = `${SOURCES_DIR}/${f.file}`;
    const found = probe(f.file);
    if (!found) messages.push(missingSourceMessage({ file: f.file, obtainFrom: f.obtainFrom, targetPath }));
    else if (found.sha256.toLowerCase() !== f.sha256) {
      messages.push(hashMismatchMessage({ file: f.file, expected: f.sha256, actual: found.sha256.toLowerCase(), obtainFrom: f.obtainFrom, targetPath }));
    }
  }
  return { ok: messages.length === 0, messages };
}

/** "Stand 07.05.2025", with an optional colon (OD-4) and whitespace from text extraction inside the date (F10). */
export function checkStand(catalogueText: string): boolean {
  return /Stand\s*:?\s*07\s*\.\s*05\s*\.\s*2025/.test(catalogueText);
}
