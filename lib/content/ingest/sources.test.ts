// Task 2.6 — source verification (FR-84). Pure: the file probe is injected.
// Contract for lib/content/ingest/sources.ts:
//   parseSourcesReadme(markdown: string): {
//     catalogue: { file: string; sha256: string; url: string };
//     answers:   { file: string; sha256: string; publisher: string };
//   }
//   verifySources(spec, probe: (file: string) => { sha256: string } | null):
//     { ok: boolean; messages: string[] }      every failure collected (both files reported), messages
//                                               built by messages.ts, IDs/paths/hashes only, no stack trace
//   checkStand(catalogueText: string): boolean  "Stand 07.05.2025" with optional colon (OD-4)
// The committed docs/input/sources/README.md is read (it holds no catalogue content). The PDFs are never read.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { checkStand, parseSourcesReadme, verifySources } from "./sources.ts";
import { REPO_ROOT } from "../../../tests/helpers/content-fixture.ts";

const README = readFileSync(join(REPO_ROOT, "docs", "input", "sources", "README.md"), "utf8");
const CAT = "bamf-gesamtfragenkatalog-2025-05-07.pdf";
const ANS = "lid-einbuergerung-fragen-und-antworten-2026-11-02.pdf";
const CAT_SHA = "edd3ed5e56a35241b6cc61aa0630482dc9e64498db508a7d6892ccee2ec707a9";
const ANS_SHA = "dc464e525cc907a164e19318c6ac1983c4309605e865c7ed8d020b7a8de8a468";
const URL = "https://www.bamf.de/SharedDocs/Anlagen/DE/Integration/Einbuergerung/gesamtfragenkatalog-lebenindeutschland.pdf?__blob=publicationFile";

describe("parseSourcesReadme", () => {
  it("extracts the file names, sha256 values, BAMF URL and publisher from the committed README", () => {
    const spec = parseSourcesReadme(README);
    expect(spec.catalogue).toMatchObject({ file: CAT, sha256: CAT_SHA, url: URL });
    expect(spec.answers).toMatchObject({ file: ANS, sha256: ANS_SHA, publisher: "lid-einbuergerung.de" });
  });

  it("fails loudly (throws) on a README without the source tables — a programmer/setup error, not silence", () => {
    // The error must say what is wrong with the README, not merely be any exception.
    expect(() => parseSourcesReadme("# Nothing here\n")).toThrow(/README|sha256|source/i);
  });
});

describe("verifySources", () => {
  const spec = () => parseSourcesReadme(README);
  const good = (file: string) => ({ sha256: file === CAT ? CAT_SHA : ANS_SHA });

  it("both files present with matching hashes: ok, no messages", () => {
    const r = verifySources(spec(), good);
    expect(r).toEqual({ ok: true, messages: [] });
  });

  it("a missing catalogue names the file name, the BAMF URL and docs/input/sources/<file>", () => {
    const r = verifySources(spec(), (f) => (f === CAT ? null : good(f)));
    expect(r.ok).toBe(false);
    const text = r.messages.join("\n");
    expect(text).toContain(CAT);
    expect(text).toContain(URL);
    expect(text).toContain(`docs/input/sources/${CAT}`);
    expect(text).not.toMatch(/\bat .+:\d+:\d+\)?$/m); // no stack trace
  });

  it("a different answer hash names the file, the expected and the actual hash, where to obtain and where to place it", () => {
    const actual = "0".repeat(64);
    const r = verifySources(spec(), (f) => (f === ANS ? { sha256: actual } : good(f)));
    expect(r.ok).toBe(false);
    const text = r.messages.join("\n");
    expect(text).toContain(ANS);
    expect(text).toContain(ANS_SHA);
    expect(text).toContain(actual);
    expect(text).toContain("lid-einbuergerung.de");
    expect(text).toContain(`docs/input/sources/${ANS}`);
  });

  it("collects every failure before exit: both files missing gives a message for each", () => {
    const r = verifySources(spec(), () => null);
    expect(r.ok).toBe(false);
    const text = r.messages.join("\n");
    expect(text).toContain(CAT);
    expect(text).toContain(ANS);
  });
});

describe("checkStand (OD-4)", () => {
  it.each(["Stand 07.05.2025", "Stand: 07.05.2025", "Titel … Stand:  07.05.2025 … weiter", "Stand: 07.05.2025"])("accepts %j", (t) => {
    expect(checkStand(t)).toBe(true);
  });

  it.each(["Stand 07.05.2024", "Stand: 26.05.2025", "Datum: 07.05.2025", "", "Stand 7.5.2025"])("rejects %j", (t) => {
    expect(checkStand(t)).toBe(false);
  });
});

// @trace FR-84
