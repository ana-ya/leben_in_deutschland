import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

// @trace NFR-31
// App-shell spec "Slice 2 styles use logical properties": the app's own styles
// and class names use CSS logical properties. Vendored Klar files live under
// design/klar/ and are not scanned; test files are not product code.

const ROOT = join(import.meta.dirname, "..", "..");
const SCANNED = ["app", "lib"];

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.(tsx?|css)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

const PHYSICAL_UTILITY =
  /^(?:(?:ml|mr|pl|pr|left|right)-\S+|(?:border-[lr]|rounded-[lr]|rounded-(?:tl|tr|bl|br))(?:-\S+)?|text-(?:left|right)|float-(?:left|right))$/;

// Class tokens: strip variants (md:, hover:, [&>*]:), important (!) and negative (-) prefixes.
function physicalUtilities(source: string): string[] {
  return (source.match(/[^\s"'`{}(),;]+/g) ?? [])
    .map((token) => token.split(":").at(-1)!.replace(/^!?-?/, ""))
    .filter((token) => PHYSICAL_UTILITY.test(token));
}

function physicalDeclarations(css: string): string[] {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const hits: string[] = [];
  for (const match of withoutComments.matchAll(/(?:^|[\s;{])([a-z-]+)\s*:\s*([^;{}]+)/gm)) {
    const [, property, value] = match;
    if (/^(?:margin|padding)-(?:left|right)$|^border-(?:left|right)(?:-[a-z]+)?$|^border-(?:top|bottom)-(?:left|right)-radius$|^(?:left|right)$/.test(property)) hits.push(`${property}: ${value.trim()}`);
    else if (/^(?:float|text-align)$/.test(property) && /^(?:left|right)\b/.test(value.trim())) hits.push(`${property}: ${value.trim()}`);
  }
  return hits;
}

// Inline style objects in TSX: style={{ marginLeft: 4 }}.
function physicalInlineStyles(source: string): string[] {
  const hits: string[] = [];
  for (const block of source.matchAll(/style=\{\{([\s\S]*?)\}\}/g)) {
    for (const key of block[1].matchAll(/\b(marginLeft|marginRight|paddingLeft|paddingRight|borderLeft\w*|borderRight\w*|border(?:Top|Bottom)(?:Left|Right)Radius|left|right)\s*:/g)) hits.push(key[1]);
    for (const value of block[1].matchAll(/\b(float|textAlign)\s*:\s*["'](left|right)["']/g)) hits.push(`${value[1]}: ${value[2]}`);
  }
  return hits;
}

function violations(path: string): string[] {
  const source = readFileSync(path, "utf8");
  const found = path.endsWith(".css") ? physicalDeclarations(source) : [...physicalUtilities(source), ...physicalInlineStyles(source)];
  return found.map((hit) => `${relative(ROOT, path)}: ${hit}`);
}

describe("logical properties without RTL (NFR-31)", () => {
  const scanned = SCANNED.flatMap((dir) => files(join(ROOT, dir)));

  it("scans the app's own styles and class names", () => {
    const names = scanned.map((path) => relative(ROOT, path));
    expect(names).toEqual(expect.arrayContaining(["app/globals.css", "lib/app-shell/Shell.tsx"]));
    expect(names.some((name) => name.startsWith("design/"))).toBe(false);
  });

  it("No physical inline-direction properties", () => {
    expect(scanned.flatMap(violations)).toEqual([]);
  });

  it("the scan flags planted physical classes, declarations and inline styles", () => {
    expect(physicalUtilities('className="ml-4 md:pr-2 hover:text-left -left-1 border-l rounded-tr-lg ms-4 text-start"')).toEqual(["ml-4", "pr-2", "text-left", "left-1", "border-l", "rounded-tr-lg"]);
    expect(physicalDeclarations(".a { margin-left: 4px; padding-inline-start: 2px; text-align: right; left: 0; border-top-left-radius: 2px }")).toEqual([
      "margin-left: 4px", "text-align: right", "left: 0", "border-top-left-radius: 2px",
    ]);
    expect(physicalInlineStyles("<div style={{ marginLeft: 4, insetInlineStart: 0 }} />")).toEqual(["marginLeft"]);
  });
});
