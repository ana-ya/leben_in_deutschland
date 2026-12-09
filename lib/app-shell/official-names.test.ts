import { describe, expect, it } from "vitest";
import { LOCALES, getMessages, type AppMessages } from "./messages.ts";

// @trace NFR-27
// App-shell spec "Slice 2 UI catalogues keep official names": the UI string
// catalogues keep official names verbatim. The S1 Bundesland list scenario is
// owned by onboarding (slice 4) and is not tested here.

const BUNDESLAENDER = [
  "Baden-Württemberg", "Bayern", "Berlin", "Brandenburg", "Bremen", "Hamburg", "Hessen", "Mecklenburg-Vorpommern",
  "Niedersachsen", "Nordrhein-Westfalen", "Rheinland-Pfalz", "Saarland", "Sachsen", "Sachsen-Anhalt", "Schleswig-Holstein", "Thüringen",
];
const TERMS = ["BAMF", "Bundestag", "Bundesrat", "Grundgesetz", "Leben in Deutschland", "Einbürgerungstest", ...BUNDESLAENDER];

const DENYLIST = [
  "Federal Parliament", "Federal Council", "Basic Law", "Life in Germany", "naturalisation test", "naturalization test",
  "Bavaria", "North Rhine-Westphalia", "Thuringia",
  "Бундестаг", "Бундесрат", "Основной закон", "Жизнь в Германии", "Бавария", "Северный Рейн-Вестфалия", "Тюрингия",
  // Beyond the spec's minimum: BAMF and the remaining Bundesland exonyms/transliterations.
  "Federal Office for Migration", "БАМФ", "Федеральное ведомство по делам миграции", "тест на натурализацию",
  "Lower Saxony", "Hesse", "Saxony", "Rhineland-Palatinate", "Mecklenburg-Western Pomerania", "Baden-Wurttemberg",
  "Баден-Вюртемберг", "Берлин", "Бранденбург", "Бремен", "Гамбург", "Гессен", "Мекленбург", "Нижняя Саксония",
  "Рейнланд", "Саар", "Саксония", "Шлезвиг",
];

function strings(value: unknown, prefix = ""): Map<string, string> {
  const out = new Map<string, string>();
  const walk = (node: unknown, path: string) => {
    if (typeof node === "string") out.set(path, node);
    else if (Array.isArray(node)) node.forEach((child, index) => walk(child, `${path}[${index}]`));
    else if (node && typeof node === "object") for (const [key, child] of Object.entries(node)) walk(child, path ? `${path}.${key}` : key);
  };
  walk(value, prefix);
  return out;
}

function missingTerms(de: AppMessages, other: AppMessages): string[] {
  const target = strings(other);
  const misses: string[] = [];
  for (const [path, value] of strings(de)) {
    for (const term of TERMS) if (value.includes(term) && !(target.get(path) ?? "").includes(term)) misses.push(`${path}: ${term}`);
  }
  return misses;
}

// Whole-word, case-insensitive: "Hesse" must not match the German "Hessen".
const wholeWord = (form: string) => new RegExp(`(?<!\\p{L})${form.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?!\\p{L})`, "iu");

function translatedForms(catalogue: AppMessages): string[] {
  const hits: string[] = [];
  for (const [path, value] of strings(catalogue)) {
    for (const form of DENYLIST) if (wholeWord(form).test(value)) hits.push(`${path}: ${form}`);
  }
  return hits;
}

describe("official names in the UI catalogues (NFR-27)", () => {
  it("Listed terms survive in English and Russian strings", () => {
    const de = getMessages("de");
    const carriers = [...strings(de).values()].filter((value) => TERMS.some((term) => value.includes(term)));
    expect(carriers.length).toBeGreaterThan(0);
    expect(missingTerms(de, getMessages("en"))).toEqual([]);
    expect(missingTerms(de, getMessages("ru"))).toEqual([]);
    for (const locale of LOCALES) expect(getMessages(locale).productName).toBe("Leben in Deutschland");
  });

  it("Listed terms: the check flags a translated counterpart", () => {
    const de = getMessages("de");
    const ru = getMessages("ru");
    const planted = { ...ru, setup: { ...ru.setup, steps: ["Положите каталог ведомства и PDF с ответами в папку источников.", ...ru.setup.steps.slice(1)] } };
    expect(missingTerms(de, planted)).toEqual(["setup.steps[0]: BAMF"]);
  });

  it("No translated forms in English and Russian strings", () => {
    expect(translatedForms(getMessages("en"))).toEqual([]);
    expect(translatedForms(getMessages("ru"))).toEqual([]);
  });

  it("No translated forms: the check flags planted translations", () => {
    const en = getMessages("en");
    expect(translatedForms({ ...en, productName: "Life in Germany" })).toEqual(["productName: Life in Germany"]);
    const ru = getMessages("ru");
    expect(translatedForms({ ...ru, shell: { ...ru.shell, placeholder: "Бавария" } })).toEqual(["shell.placeholder: Бавария"]);
    expect(translatedForms({ ...en, shell: { ...en.shell, placeholder: "Questions for Hessen and Sachsen-Anhalt." } })).toEqual([]);
    expect(translatedForms({ ...en, shell: { ...en.shell, placeholder: "Questions for Hesse." } })).toEqual(["shell.placeholder: Hesse"]);
  });
});
