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
    return /\.(?:[cm]?[jt]sx?|css)$/.test(name) && !/\.test\.[cm]?[jt]sx?$/.test(name) ? [path] : [];
  });
}

const PHYSICAL_UTILITY =
  /^(?:(?:ml|mr|pl|pr|left|right)-\S+|(?:border-[lr]|rounded-[lr]|rounded-(?:tl|tr|bl|br))(?:-\S+)?|text-(?:left|right)|float-(?:left|right))$/;

const PHYSICAL_PROPERTY = /^(?:-[a-z]+-)?(?:(?:margin|padding)-(?:left|right)|border-(?:left|right)(?:-[a-z]+)?|border-(?:top|bottom)-(?:left|right)-radius|left|right)$/;

// Class tokens: arbitrary properties ([margin-left:4px]) are checked by property
// name first; otherwise strip variants (md:, hover:, [&>*]:), important (! or
// trailing !) and negative (-) prefixes.
function physicalUtilities(source: string): string[] {
  const hits: string[] = [];
  for (const token of source.match(/[^\s"'`{}(),;]+/g) ?? []) {
    const arbitrary = [...token.matchAll(/\[([a-zA-Z-]+):([^\]]+)\]/g)].filter(([, property, value]) =>
      PHYSICAL_PROPERTY.test(property.toLowerCase()) || (/^(?:float|text-align)$/i.test(property) && /^(?:left|right)\b/.test(value)));
    if (arbitrary.length) { hits.push(...arbitrary.map(([match]) => match)); continue; }
    const utility = token.split(":").at(-1)!.replace(/^!?-?/, "").replace(/!$/, "");
    if (PHYSICAL_UTILITY.test(utility)) hits.push(utility);
  }
  return hits;
}

function physicalDeclarations(css: string): string[] {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const hits: string[] = [];
  for (const match of withoutComments.matchAll(/(?:^|[\s;{])([a-zA-Z-]+)\s*:\s*([^;{}]+)/gm)) {
    const property = match[1].toLowerCase();
    const value = match[2].trim();
    if (PHYSICAL_PROPERTY.test(property)) hits.push(`${property}: ${value}`);
    else if (/^(?:float|text-align)$/.test(property) && /^(?:left|right)\b/i.test(value)) hits.push(`${property}: ${value}`);
  }
  // @apply operands are Tailwind utilities.
  for (const apply of withoutComments.matchAll(/@apply\s+([^;}]+)/g)) hits.push(...physicalUtilities(apply[1]).map((hit) => `@apply ${hit}`));
  return hits;
}

// Style objects anywhere in source (inline style={{...}} or a separate const):
// physical camelCase keys. Bare left/right keys are only flagged inside
// style={{...}}, because ordinary objects legitimately use them.
function physicalInlineStyles(source: string): string[] {
  const hits: string[] = [];
  for (const key of source.matchAll(/\b(marginLeft|marginRight|paddingLeft|paddingRight|borderLeft\w*|borderRight\w*|border(?:Top|Bottom)(?:Left|Right)Radius)\s*:/g)) hits.push(key[1]);
  for (const value of source.matchAll(/\b(float|textAlign)\s*:\s*["'](left|right)["']/g)) hits.push(`${value[1]}: ${value[2]}`);
  for (const block of source.matchAll(/style=\{\{([\s\S]*?)\}\}/g)) {
    for (const key of block[1].matchAll(/(?:^|[\s,{])(left|right)\s*:/g)) hits.push(key[1]);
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

  it("the scan flags arbitrary properties, @apply, vendor prefixes and style objects", () => {
    expect(physicalUtilities('className="[margin-left:4px] md:[padding-right:2px] [text-align:right] [margin-inline-start:4px] ml-2!"')).toEqual([
      "[margin-left:4px]", "[padding-right:2px]", "[text-align:right]", "ml-2",
    ]);
    expect(physicalDeclarations("@layer components { .a { @apply pl-4 md:mr-2 ps-2; } .b { -webkit-margin-left: 1px; Margin-Left: 2px } }")).toEqual([
      "-webkit-margin-left: 1px", "margin-left: 2px", "@apply pl-4", "@apply mr-2",
    ]);
    expect(physicalInlineStyles("const styles = { paddingRight: 2, textAlign: 'left' };\n<div style={{ left: 0 }} />")).toEqual(["paddingRight", "textAlign: left", "left"]);
  });
});
