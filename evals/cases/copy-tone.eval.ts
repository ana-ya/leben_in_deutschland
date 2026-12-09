// NFR-26 — copy-tone eval cases for the slice 2 UI catalogues (Klar voice).
// Graded by a fresh eval-judge agent (maker != checker). Each produce() renders
// the CURRENT catalogue of one app language as a labelled list, marking the
// role of each string so the judge can check button labels and headings.
// lib/app-shell/copy-tone-eval.test.ts fails when the copy changes after grading.
import { getMessages, languageNames, type Locale } from "../../lib/app-shell/messages.ts";

interface EvalCase {
  id: string;
  trace: string[];
  dimension: string;
  capability: string;
  locale: Locale;
  scenario: string;
  produce: () => Promise<string>;
  rubric: string[];
}

function render(locale: Locale): string {
  const m = getMessages(locale);
  const lines = [
    `App language: ${languageNames[locale]} (${locale})`,
    `[product name] ${m.productName}`,
    `[eyebrow label] ${m.contentLanguage}`,
    `[navigation landmark label] ${m.navigation.label}`,
    `[navigation item] ${m.navigation.start}`,
    `[navigation item] ${m.navigation.topics}`,
    `[navigation item] ${m.navigation.progress}`,
    `[navigation item] ${m.navigation.settings}`,
    `[skip link] ${m.shell.skip}`,
    `[language button, accessible name] ${m.shell.languageButton}`,
    `[placeholder body text] ${m.shell.placeholder}`,
    `[setup screen heading] ${m.setup.title}`,
    `[setup screen body] ${m.setup.body}`,
    ...m.setup.steps.map((step, index) => `[setup step ${index + 1}] ${step}`),
    `[button] ${m.setup.reload}`,
    `[status icon, accessible name] ${m.setup.warning}`,
    `[dialog heading] ${m.languageDialog.title}`,
    `[dialog note] ${m.languageDialog.note}`,
    `[button] ${m.languageDialog.close}`,
    ...Object.values(languageNames).map((name) => `[language option in the dialog] ${name}`),
  ];
  return lines.join("\n");
}

const COMMON = [
  "CRITICAL: no emoji and no spelled-out numbers where a digit is meant",
  "plain language at about CEFR A2 to B1: short sentences, common words, no jargon beyond the named commands and file names a setup step needs",
  "sentence case for headings, labels and buttons (only the first word and proper nouns capitalised; German nouns are capitalised by grammar)",
  "CRITICAL: button labels are short and start with a verb, or are a single verb (e.g. \"Neu laden\", \"Schließen\"); a button whose visible text is a language code keeps that code first in its accessible name (WCAG 2.5.3 label in name) and continues with a verb phrase",
  "the product name \"Leben in Deutschland\" and official names such as BAMF appear unchanged",
  "calm, neutral, blame-free tone; the setup text tells the learner the next step",
];

export const cases: EvalCase[] = [
  {
    id: "eval-copy-tone-de",
    trace: ["NFR-26"],
    dimension: "copy-tone",
    capability: "app-shell",
    locale: "de",
    scenario: "All slice 2 UI strings in German (shell, navigation, language dialog, S0 setup screen).",
    produce: async () => render("de"),
    rubric: [...COMMON, "CRITICAL: addresses the learner with informal du (du/dein, imperative \"Lade\", \"Führe … aus\"), never Sie"],
  },
  {
    id: "eval-copy-tone-en",
    trace: ["NFR-26"],
    dimension: "copy-tone",
    capability: "app-shell",
    locale: "en",
    scenario: "All slice 2 UI strings in English (shell, navigation, language dialog, S0 setup screen).",
    produce: async () => render("en"),
    rubric: [...COMMON, "addresses the learner directly in the second person with plain imperatives"],
  },
  {
    id: "eval-copy-tone-ru",
    trace: ["NFR-26"],
    dimension: "copy-tone",
    capability: "app-shell",
    locale: "ru",
    scenario: "All slice 2 UI strings in Russian (shell, navigation, language dialog, S0 setup screen).",
    produce: async () => render("ru"),
    rubric: [...COMMON, "CRITICAL: addresses the learner with polite вы (imperatives such as \"Скачайте\", \"Выполните\"), never informal ты"],
  },
];
