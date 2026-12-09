// PR #4 review r1, finding 4846092925: the S0 setup E2E run (playwright.setup.config.ts) must not
// overwrite the main E2E run's evidence: test-results/ (incl. .last-run.json, which the acceptance
// check reads) and the HTML report in playwright-report/. Both configs are evaluated as CI sees them.
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

type ReporterEntry = string | [string, Record<string, unknown>?];
type LoadedConfig = { outputDir?: string; reporter?: string | ReporterEntry[] };

const ROOT = resolve(import.meta.dirname, "..");
const DEFAULT_OUTPUT_DIR = "test-results";
const DEFAULT_HTML_DIR = "playwright-report";

async function loadConfigs(): Promise<{ main: LoadedConfig; setup: LoadedConfig }> {
  vi.resetModules();
  const main = (await import("../playwright.config.ts")).default as LoadedConfig;
  const setup = (await import("../playwright.setup.config.ts")).default as LoadedConfig;
  return { main, setup };
}
const outputDirOf = (config: LoadedConfig) => resolve(ROOT, config.outputDir ?? DEFAULT_OUTPUT_DIR);
function htmlDirOf(config: LoadedConfig): string | null {
  const reporters = typeof config.reporter === "string" ? [config.reporter] : (config.reporter ?? []);
  for (const entry of reporters) {
    const [name, options] = typeof entry === "string" ? [entry, undefined] : entry;
    if (name === "html") return resolve(ROOT, String(options?.outputFolder ?? DEFAULT_HTML_DIR));
  }
  return null;
}

afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

// @trace FR-86, NFR-15
describe("setup E2E evidence is kept apart from the main E2E evidence (PR #4 r1 / 4846092925)", () => {
  it.each([["CI", "1"], ["local", ""]])("%s: the setup run writes test results (and .last-run.json) outside the main run's outputDir", async (_label, ci) => {
    vi.stubEnv("CI", ci);
    const { main, setup } = await loadConfigs();
    const mainOut = outputDirOf(main);
    const setupOut = outputDirOf(setup);
    expect(setupOut).not.toBe(mainOut);
    // Neither may contain the other: Playwright clears its outputDir at the start of a run.
    expect(setupOut.startsWith(`${mainOut}/`)).toBe(false);
    expect(mainOut.startsWith(`${setupOut}/`)).toBe(false);
  });

  it("CI: both runs keep an HTML report, in different folders", async () => {
    vi.stubEnv("CI", "1");
    const { main, setup } = await loadConfigs();
    const mainHtml = htmlDirOf(main);
    const setupHtml = htmlDirOf(setup);
    expect(mainHtml).not.toBeNull();
    expect(setupHtml).not.toBeNull();
    expect(setupHtml).not.toBe(mainHtml);
    expect(setupHtml).not.toBe(outputDirOf(setup));
    expect(setupHtml).not.toBe(outputDirOf(main));
  });
});
