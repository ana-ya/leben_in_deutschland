// Shared helpers of the content CLIs (ingest.ts, check.ts; F11): argument parsing, one-line error text
// and the source verification against docs/input/sources/README.md, which reuses verifySources so both
// commands apply the same hash rule and the same messages.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseSourcesReadme, verifySources } from "../../lib/content/ingest/sources.ts";
import type { SourceKind, SourceSpec } from "../../lib/content/ingest/sources.ts";

/** The value after `--name` on the command line, if any. */
export function argValue(argv: readonly string[], name: string): string | undefined {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : undefined;
}

/** The first line of an error's message: no stack traces or library internals in user output. */
export const errorText = (e: unknown): string => (e instanceof Error ? e.message : String(e)).split("\n")[0];

export const sha256File = (path: string): string => createHash("sha256").update(readFileSync(path)).digest("hex");

/** True when the module with this import.meta.url is the script node was started with. */
export const isMain = (moduleUrl: string): boolean => !!process.argv[1] && moduleUrl === pathToFileURL(resolve(process.argv[1])).href;

export type SourcesResult =
  | { ok: true; spec: SourceSpec }
  | { ok: false; stage: "readme"; reason: string }
  | { ok: false; stage: "files"; spec: SourceSpec; messages: string[] };

/** Reads the sources README and verifies the given source files (existence and SHA-256) in `sourcesDir`. */
export function verifyLocalSources(opts: { readmePath: string; sourcesDir: string; which?: readonly SourceKind[] }): SourcesResult {
  let spec: SourceSpec;
  try {
    spec = parseSourcesReadme(readFileSync(opts.readmePath, "utf8"));
  } catch (e) {
    return { ok: false, stage: "readme", reason: errorText(e) };
  }
  const verified = verifySources(
    spec,
    (file) => {
      const p = join(opts.sourcesDir, file);
      return existsSync(p) ? { sha256: sha256File(p) } : null;
    },
    opts.which,
  );
  return verified.ok ? { ok: true, spec } : { ok: false, stage: "files", spec, messages: verified.messages };
}
