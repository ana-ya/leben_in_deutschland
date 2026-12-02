// NFR-32 structural checks: the single definition of "complete" for the loader, `content:check`,
// the ingestion and the fixture (design § Data model, "Structural check result"). Pure: file
// existence is injected. Never throws on bad content — every problem becomes a failed check that
// names IDs (question "G-007", option "BY-01 C", Land "Hessen", mapping ID), never content text.
import { EXPECTED_COUNTS, OPTION_LETTERS, PICTURE_OPTION_IDS, QUESTION_IMAGE_IDS, imageFile, optionImageKey, questionImageKey } from "./images.ts";
import { GENERAL_COUNT, LANDS, QUESTIONS_PER_LAND, allQuestionIds, generalId, landOfId, landQuestionId } from "./lands.ts";
import { IMAGE_FILE_PATTERN, answerSchema, manifestSchema, questionSchema, topicMappingEntrySchema, topicMappingSchema } from "./schema.ts";
import { TOPIC_KEYS, isTopicKey } from "./topics.ts";
import type { CheckResult } from "./types.ts";

export interface DatasetInput {
  manifest: unknown;
  questions: unknown;
  answers: unknown;
  /** Omitted (undefined) = topic checks are not run (ingest step 7: the mapping may not exist yet). */
  mapping?: unknown;
}

export interface ValidateIo {
  /** Does `<dataset dir>/<file>` exist? `file` is dataset-relative, e.g. `images/G-055.png`. */
  imageExists: (file: string) => boolean;
}

export interface ValidationResult {
  ok: boolean;
  checks: CheckResult[];
}

type Loose = Record<string, unknown>;

const isObject = (v: unknown): v is Loose => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown): string | undefined => (typeof v === "string" ? v : undefined);
/**
 * SEC-9 / F5: only a value that matches the question-ID schema is ever printed as an ID. Anything else
 * (a sentence, a path, markup, content text) is referred to by its position instead.
 */
const ID_SHAPE = /^(G-\d{3}|[A-Z]{2}-\d{2})$/;
const idOf = (v: unknown): string | undefined => (typeof v === "string" && ID_SHAPE.test(v) ? v : undefined);
const blank = (v: unknown) => typeof v !== "string" || v.trim() === "";
const uniq = (ids: string[]) => [...new Set(ids)];

function check(name: string, expected: string, actual: string, ids: string[], failed = ids.length > 0): CheckResult {
  return { name, expected, actual, status: failed ? "fail" : "pass", ids: uniq(ids) };
}

interface LooseImage {
  owner: string; // "G-055" or "BY-01 C"
  key: string; // expected key: "G-055" or "BY-01-3"
  value: unknown;
}

/** A question read defensively: every field may be missing or of the wrong type. */
interface LooseQuestion {
  raw: Loose;
  label: string; // its ID, or "question <position>" when it has no well-formed ID (SEC-9)
  id?: string;
  options: unknown[] | undefined;
}

function looseQuestions(questions: unknown): LooseQuestion[] {
  if (!Array.isArray(questions)) return [];
  return questions.map((q, i) => {
    const raw = isObject(q) ? q : {};
    const id = idOf(raw.id);
    return { raw, label: id ?? `question ${i + 1}`, id, options: Array.isArray(raw.options) ? raw.options : undefined };
  });
}

function optionImages(q: LooseQuestion): unknown[] {
  return (q.options ?? []).map((o) => (isObject(o) ? o.image : undefined));
}

export function validateDataset(data: DatasetInput, io: ValidateIo): ValidationResult {
  const checks: CheckResult[] = [];
  const qs = looseQuestions(data.questions);
  const byId = new Map<string, LooseQuestion>();
  for (const q of qs) if (q.id && !byId.has(q.id)) byId.set(q.id, q);

  // ── manifest: declared counts are checked against the constants, never trusted ──
  {
    const parsed = manifestSchema.safeParse(data.manifest);
    const ids: string[] = [];
    let actual = "valid";
    if (!parsed.success) {
      ids.push("manifest.json");
      actual = "missing or not valid";
    } else {
      for (const [key, want] of Object.entries(EXPECTED_COUNTS)) {
        const got = parsed.data.counts[key as keyof typeof EXPECTED_COUNTS];
        if (got !== want) ids.push(`counts.${key}`);
      }
      actual = ids.length ? `${ids.length} declared count(s) differ` : "declared counts equal the constants";
    }
    const expected = `schemaVersion 1; counts ${Object.entries(EXPECTED_COUNTS)
      .map(([k, v]) => `${k} ${v}`)
      .join(", ")}`;
    checks.push(check("manifest counts", expected, actual, ids));
  }

  // ── question set: 460 questions on exactly the expected IDs ──
  {
    const ids: string[] = [];
    if (!Array.isArray(data.questions)) ids.push("questions.json");
    const expectedIds = allQuestionIds();
    const expectedSet = new Set(expectedIds);
    const seen = new Map<string, number>();
    for (const q of qs) {
      if (!q.id) ids.push(q.label);
      else seen.set(q.id, (seen.get(q.id) ?? 0) + 1);
    }
    for (const id of expectedIds) if (!seen.has(id)) ids.push(id); // missing
    for (const [id, n] of seen) if (!expectedSet.has(id) || n > 1) ids.push(id); // unknown or duplicate
    checks.push(check("questions", `${EXPECTED_COUNTS.questions} questions (300 general + 16 × 10 Bundesland), each ID once`, `${qs.length} questions`, ids));
  }

  // ── question format (schema, including the image refinements) ──
  {
    const ids = qs.filter((q) => !questionSchema.safeParse(q.raw).success).map((q) => q.label);
    checks.push(check("question format", "every question matches the dataset schema", `${qs.length - ids.length} of ${qs.length} valid`, ids));
  }

  // ── general questions: numbers 1–300, each once, matching the ID ──
  {
    const general = qs.filter((q) => q.raw.part === "general" || q.id?.startsWith("G-"));
    const ids: string[] = [];
    const byNumber = new Map<number, string[]>();
    for (const q of general) {
      const n = q.raw.number;
      if (q.raw.part !== "general" || q.raw.land !== undefined) ids.push(q.label);
      if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > GENERAL_COUNT || q.id !== generalId(n)) ids.push(q.label);
      if (typeof n === "number") byNumber.set(n, [...(byNumber.get(n) ?? []), q.label]);
    }
    for (const labels of byNumber.values()) if (labels.length > 1) ids.push(...labels);
    for (let n = 1; n <= GENERAL_COUNT; n++) if (!byNumber.has(n)) ids.push(generalId(n));
    checks.push(check("general questions", `${GENERAL_COUNT} (numbers 1–300, each once)`, `${general.length}`, ids));
  }

  // ── Bundesland questions: 16 × 10, per-Land numbers 1–10 ──
  {
    const ids: string[] = [];
    const land = qs.filter((q) => q.raw.part === "bundesland" || (q.id !== undefined && landOfId(q.id) !== undefined));
    for (const l of LANDS) {
      const own = land.filter((q) => q.raw.land === l.name || q.id?.startsWith(`${l.code}-`));
      if (own.length !== QUESTIONS_PER_LAND) ids.push(l.name);
      const numbers = new Map<number, number>();
      for (const q of own) {
        const n = q.raw.number;
        const ok =
          q.raw.part === "bundesland" &&
          q.raw.land === l.name &&
          typeof n === "number" &&
          Number.isInteger(n) &&
          n >= 1 &&
          n <= QUESTIONS_PER_LAND &&
          q.id === landQuestionId(l.code, n);
        if (!ok) ids.push(q.label);
        if (typeof n === "number") numbers.set(n, (numbers.get(n) ?? 0) + 1);
      }
      for (let n = 1; n <= QUESTIONS_PER_LAND; n++) if (numbers.get(n) !== 1 && !ids.includes(l.name)) ids.push(l.name);
    }
    for (const q of land) {
      const l = q.id ? landOfId(q.id) : undefined;
      if (!l || q.raw.land !== l.name) ids.push(q.label);
    }
    checks.push(check("Bundesland questions", `16 × ${QUESTIONS_PER_LAND} (per Land numbers 1–10, each once)`, `${land.length}`, ids));
  }

  // ── question text and 4 non-empty options (FR-1, FR-2) ──
  {
    const textIds = qs.filter((q) => blank(q.raw.text)).map((q) => q.label);
    checks.push(check("question text", "every question has a non-empty text", `${qs.length - textIds.length} of ${qs.length}`, textIds));
    const ids: string[] = [];
    for (const q of qs) {
      if (!q.options || q.options.length !== 4) {
        ids.push(q.label);
        continue;
      }
      q.options.forEach((o, i) => {
        if (!isObject(o) || blank(o.text)) ids.push(q.label, `${q.label} ${OPTION_LETTERS[i]}`);
      });
    }
    checks.push(check("4 options per question", "4 non-empty options per question", `${qs.length - uniq(ids.filter((x) => !x.includes(" "))).length} of ${qs.length}`, ids));
  }

  // ── answer key: exactly one correct option 0..3 per question (FR-3) ──
  {
    const ids: string[] = [];
    const answers = Array.isArray(data.answers) ? data.answers : [];
    if (!Array.isArray(data.answers)) ids.push("answers.json");
    const perId = new Map<string, number>();
    answers.forEach((a, i) => {
      const id = isObject(a) ? idOf(a.id) : undefined;
      if (!id) {
        ids.push(`answer ${i + 1}`);
        return;
      }
      if (!answerSchema.safeParse(a).success) ids.push(id);
      const c = isObject(a) ? a.correct : undefined;
      if (typeof c !== "number" || !Number.isInteger(c) || c < 0 || c > 3) ids.push(id);
      if (!byId.has(id)) ids.push(id);
      perId.set(id, (perId.get(id) ?? 0) + 1);
    });
    let exactlyOne = 0;
    for (const q of qs) {
      const n = q.id ? (perId.get(q.id) ?? 0) : 0;
      if (n === 1) exactlyOne++;
      else ids.push(q.label);
    }
    checks.push(check("exactly one correct answer", "1 correct option (0–3) per question", `${exactlyOne} of ${qs.length}`, ids));
  }

  // ── images (FR-4, S1-5) ──
  const questionImageSet = new Set(QUESTION_IMAGE_IDS);
  const pictureSet = new Set(PICTURE_OPTION_IDS);
  {
    // question images: exactly on the 24 IDs
    const ids: string[] = [];
    const withImage = qs.filter((q) => q.raw.image !== undefined);
    for (const q of withImage) if (!q.id || !questionImageSet.has(q.id)) ids.push(q.label);
    for (const id of QUESTION_IMAGE_IDS) if (byId.get(id)?.raw.image === undefined) ids.push(id);
    checks.push(check("question images", `${EXPECTED_COUNTS.questionImages} (G-055 … G-235 and <Land>-08), each with a text alternative`, `${withImage.length}`, ids));
  }
  {
    // picture-option questions: exactly on the 19 IDs, all 4 options with an image
    const ids: string[] = [];
    const picture = qs.filter((q) => optionImages(q).some((im) => im !== undefined));
    let complete = 0;
    for (const q of picture) {
      const ims = optionImages(q);
      if (!q.id || !pictureSet.has(q.id)) ids.push(q.label);
      if (ims.length === 4 && ims.every((im) => im !== undefined)) complete++;
      else ids.push(q.label);
    }
    for (const id of PICTURE_OPTION_IDS) {
      const q = byId.get(id);
      const ims = q ? optionImages(q) : [];
      if (!q || ims.length !== 4 || ims.some((im) => im === undefined)) {
        ids.push(id);
        ims.forEach((im, i) => im === undefined && ids.push(`${id} ${OPTION_LETTERS[i]}`));
      }
    }
    checks.push(check("picture-option questions", `${EXPECTED_COUNTS.pictureOptionQuestions} × 4 (G-021, G-209, G-226 and <Land>-01), an image on every option`, `${complete} × 4`, ids));
  }
  {
    // one kind of image per question, never mixed
    const ids = qs
      .filter((q) => {
        const n = optionImages(q).filter((im) => im !== undefined).length;
        return (n > 0 && q.raw.image !== undefined) || (n > 0 && n !== 4);
      })
      .map((q) => q.label);
    checks.push(check("image kinds", "no question mixes picture and plain options or has both kinds of image", `${ids.length} mixed`, ids));
  }
  {
    const expectedImageIds = [...QUESTION_IMAGE_IDS, ...PICTURE_OPTION_IDS];
    const withAny = qs.filter((q) => q.raw.image !== undefined || optionImages(q).some((im) => im !== undefined));
    const set = new Set(expectedImageIds);
    const ids = [...withAny.filter((q) => !q.id || !set.has(q.id)).map((q) => q.label), ...expectedImageIds.filter((id) => !withAny.some((q) => q.id === id))];
    checks.push(check("image questions", `${EXPECTED_COUNTS.imageQuestions} (24 question images + 19 picture-option questions)`, `${withAny.length}`, ids));
  }
  {
    // image files: each existing, referenced once, named by the rule, with a non-empty alt text
    const refs: LooseImage[] = [];
    for (const q of qs) {
      if (q.raw.image !== undefined) refs.push({ owner: q.label, key: questionImageKey(q.label), value: q.raw.image });
      optionImages(q).forEach((im, i) => {
        if (im !== undefined) refs.push({ owner: `${q.label} ${OPTION_LETTERS[i]}`, key: optionImageKey(q.label, i), value: im });
      });
    }
    const fileIds: string[] = [];
    const altIds: string[] = [];
    const users = new Map<string, string[]>();
    let good = 0;
    for (const r of refs) {
      const file = isObject(r.value) ? str(r.value.file) : undefined;
      let ok = true;
      // SEC-8: only a reference that passes the naming rule is ever probed on the file system.
      if (!file || file !== imageFile(r.key) || !IMAGE_FILE_PATTERN.test(file)) ok = false;
      else if (!safeExists(io, file)) ok = false;
      if (file) users.set(file, [...(users.get(file) ?? []), r.owner]);
      if (!ok) fileIds.push(r.owner);
      else good++;
      if (!isObject(r.value) || blank(r.value.alt)) altIds.push(r.owner);
    }
    for (const owners of users.values()) if (owners.length > 1) fileIds.push(...owners);
    // a picture-option question missing an option image names that option, too
    for (const id of PICTURE_OPTION_IDS) {
      const q = byId.get(id);
      if (!q) continue;
      const ims = optionImages(q);
      if (ims.some((im) => im !== undefined)) ims.forEach((im, i) => im === undefined && fileIds.push(`${id} ${OPTION_LETTERS[i]}`));
    }
    const countWrong = refs.length !== EXPECTED_COUNTS.imageFiles || users.size !== EXPECTED_COUNTS.imageFiles;
    checks.push(
      check(
        "image files",
        `${EXPECTED_COUNTS.imageFiles} files (images/<id>.png, images/<id>-<n>.png), each existing and referenced once`,
        `${refs.length} references, ${users.size} distinct files, ${good} valid`,
        fileIds,
        fileIds.length > 0 || countWrong,
      ),
    );
    checks.push(
      check(
        "image text alternatives",
        `${EXPECTED_COUNTS.imageFiles} non-empty text alternatives`,
        `${refs.length - altIds.length} non-empty`,
        altIds,
        altIds.length > 0 || refs.length !== EXPECTED_COUNTS.imageFiles,
      ),
    );
  }

  // ── topic mapping (FR-7, FR-8) — only when a mapping is given ──
  if (data.mapping !== undefined) checks.push(...topicChecks(data.mapping, qs));

  return { ok: checks.every((c) => c.status === "pass"), checks };
}

function safeExists(io: ValidateIo, file: string): boolean {
  try {
    return io.imageExists(file);
  } catch {
    return false;
  }
}

function topicChecks(mapping: unknown, qs: LooseQuestion[]): CheckResult[] {
  const out: CheckResult[] = [];
  const valid = isObject(mapping) && mapping.schemaVersion === 1 && Array.isArray(mapping.entries);
  const entries = valid ? (mapping.entries as unknown[]) : [];
  const formatIds: string[] = topicMappingSchema.safeParse(mapping).success ? [] : ["topic-mapping.json"];
  entries.forEach((e, i) => {
    const r = topicMappingEntrySchema.safeParse(e);
    if (!r.success) formatIds.push((isObject(e) ? idOf(e.id) : undefined) ?? `entry ${i + 1}`);
  });
  out.push(check("topic mapping format", "schemaVersion 1; entries of {id, topic, flag} only", `${entries.length} entries`, formatIds));

  // Entries without a well-formed ID are reported by position in the format check above (SEC-9).
  const loose = entries.filter(isObject).filter((e) => idOf(e.id) !== undefined) as (Loose & { id: string })[];
  const generalIds = qs.filter((q) => q.id?.startsWith("G-")).map((q) => q.id as string);
  const datasetIds = new Set(qs.map((q) => q.id).filter((x): x is string => !!x));
  const mapped = new Map<string, number>();
  for (const e of loose) mapped.set(e.id, (mapped.get(e.id) ?? 0) + 1);

  const unmapped = generalIds.filter((id) => !mapped.has(id));
  out.push(check("topic for every general question", `${GENERAL_COUNT} general questions, each with exactly 1 entry`, `${generalIds.length - unmapped.length} mapped`, unmapped));

  const badKeys = loose.filter((e) => !isTopicKey(e.topic));
  out.push(
    check(
      "topic keys",
      `one of ${TOPIC_KEYS.join(", ")}`,
      badKeys.length ? `${badKeys.length} invalid topic value(s)` : "all known",
      badKeys.map((e) => e.id),
    ),
  );

  const dups = [...mapped].filter(([, n]) => n > 1).map(([id]) => id);
  out.push(check("topic mapping IDs unique", "each ID once", `${dups.length} duplicated`, dups));

  const landIds = [...mapped.keys()].filter((id) => landOfId(id) !== undefined);
  out.push(check("no Bundesland ID in the mapping", "Bundesland questions use the derived topic Bundesland (FR-8)", `${landIds.length} Bundesland IDs`, landIds));

  const unknown = [...mapped.keys()].filter((id) => !datasetIds.has(id) && landOfId(id) === undefined);
  out.push(check("topic mapping IDs in the dataset", "every mapping ID is a question of the dataset", `${unknown.length} unknown`, unknown));

  const unused = TOPIC_KEYS.filter((t) => !loose.some((e) => e.topic === t && e.id.startsWith("G-")));
  out.push(check("all 3 topics used", "each general topic has at least 1 question", `${TOPIC_KEYS.length - unused.length} of 3 used`, [...unused]));
  return out;
}
