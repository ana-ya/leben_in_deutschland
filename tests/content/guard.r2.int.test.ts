// Review round 2: hash rules cover every staged/tracked blob, including folders exempt from
// text and answer-key scanning. Synthetic pinned bytes and temporary repositories only.
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { findTextViolations, runPreCommitGuard, runRepoCheck } from "../../scripts/content/guard.mjs";
import { LAND_NAMES } from "../../lib/content/lands.ts";
import { makeTempDir } from "../helpers/content-fixture.ts";
import { IMAGE_BYTES, LONG_QUESTION, SOURCE_PDF_BYTES, git, initRepo, keyDump, write, writeDataset } from "../helpers/guard-dataset.ts";

const tmp = makeTempDir("lid-guard-r2-");
afterAll(() => tmp.cleanup());

for (const mode of ["staged", "tracked"] as const) {
  describe(`hash checks over ${mode} blobs in text-exempt folders`, () => {
    function check(dir: string, path: string, kind?: "source-pdf" | "generated-image") {
      expect(git(dir, "add", path).status).toBe(0);
      const logs: string[] = [];
      if (mode === "staged") {
        const code = runPreCommitGuard({ cwd: dir, log: (l: string) => logs.push(l), error: (l: string) => logs.push(l) });
        expect(code, logs.join("\n")).toBe(kind ? 1 : 0);
      } else {
        const result = runRepoCheck({ cwd: dir, log: (l: string) => logs.push(l) });
        expect(result.violations).toEqual([]);
        expect(result.hashViolations).toEqual(kind ? [{ path, kind, ...(kind === "generated-image" ? { key: "G-055" } : {}) }] : []);
        expect(result.textViolations).toEqual([]);
        expect(result.answerKeyLeaks).toEqual([]);
      }
      if (kind) {
        expect(logs.join("\n")).toContain(path);
        expect(logs.join("\n")).toContain(kind === "source-pdf" ? "copy of a source PDF" : "copy of the generated image G-055");
      }
    }

    it.each(["docs/input/sources/renamed.bin", "content/fixture/renamed.bin"])("blocks pinned source PDF bytes renamed to %s", (path) => {
      const dir = initRepo(join(tmp.dir, `${mode}-${path.replaceAll("/", "-")}`));
      write(dir, path, SOURCE_PDF_BYTES);
      check(dir, path, "source-pdf");
    });

    it("blocks a generated-image copy inside the synthetic fixture folder", () => {
      const dir = initRepo(join(tmp.dir, `${mode}-image`));
      writeDataset(dir);
      const path = "content/fixture/renamed.bin";
      write(dir, path, IMAGE_BYTES);
      check(dir, path, "generated-image");
    });

    it("keeps fixture text and answer-key scan exemptions", () => {
      const dir = initRepo(join(tmp.dir, `${mode}-fixture-exemption`));
      writeDataset(dir);
      const path = "content/fixture/synthetic.txt";
      write(dir, path, `${LONG_QUESTION}\n${keyDump(20, 20)}`);
      check(dir, path);
    });
  });
}

describe("owner-approved exact Land-name exemption for short options", () => {
  const file = (content: string) => [{ path: "lib/synthetic.ts", content }];
  const catalogue = (option: string) => [{ id: "G-042", text: "Synthetische Frage G-042", options: [{ text: option }] }];
  const longName = LAND_NAMES.find((name) => name.length >= 20)!;

  it("does not flag exact names from the canonical 16-Land list as short options", () => {
    expect(LAND_NAMES).toHaveLength(16);
    expect(longName.length).toBeGreaterThanOrEqual(20);
    for (const name of LAND_NAMES) {
      expect(findTextViolations(file(name.toUpperCase()), catalogue(name))).toEqual([]);
    }
  });

  it("still flags an ordinary synthetic short option", () => {
    const option = "Synthetische Antwort mit genug Zeichen";
    expect(findTextViolations(file(option), catalogue(option))).toEqual([{ path: "lib/synthetic.ts", questionId: "G-042" }]);
  });

  it("does not exempt a short option merely containing a Land name", () => {
    const option = `${longName} synthetisch`;
    expect(findTextViolations(file(option), catalogue(option))).toEqual([{ path: "lib/synthetic.ts", questionId: "G-042" }]);
  });

  it("keeps long-passage matching when the passage contains a Land name", () => {
    const option = `Synthetische Antwort über ${longName} mit weiteren synthetischen Wörtern für den unveränderten Passagenschutz`;
    expect(findTextViolations(file(option), catalogue(option))).toEqual([{ path: "lib/synthetic.ts", questionId: "G-042" }]);
  });
});

// @trace FR-87
