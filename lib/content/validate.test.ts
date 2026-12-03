// Task 2.2 — NFR-32 structural checks on in-memory copies of the fixture.
// Contract for lib/content/validate.ts:
//   validateDataset(
//     data: { manifest: unknown; questions: unknown; answers: unknown; mapping?: unknown },
//     io: { imageExists: (file: string) => boolean },   // file relative to the dataset dir
//   ): { ok: boolean; checks: CheckResult[] }
//   CheckResult = { name, expected, actual, status: "pass" | "fail", ids: string[] }   (design § Data model)
// IDs name the question ("G-007"); an option-level problem names the question
// and the option letter ("BY-01 C"); a Land-level problem names the Land.
// It never throws on bad content (the loader maps a failed result to "incomplete").
import { describe, expect, it } from "vitest";
import { validateDataset } from "./validate.ts";
import {
  failing,
  failingIds,
  findQuestion,
  imageExistsIn,
  namesOption,
  readFixture,
  type CheckLike,
  type FixtureData,
} from "../../tests/helpers/content-fixture.ts";

const fixtureIo = { imageExists: imageExistsIn() };

function run(mutate?: (d: FixtureData) => void, io = fixtureIo) {
  const d = readFixture();
  mutate?.(d);
  const result = validateDataset(d, io);
  return { ...result, checks: result.checks as CheckLike[] };
}

function expectFailNaming(checks: CheckLike[], id: string) {
  expect(failing(checks).length, "at least one check fails").toBeGreaterThan(0);
  expect(failingIds(checks), `a failing check names ${id}`).toContain(id);
}

describe("validateDataset on the fixture", () => {
  it("the unmodified fixture passes every check, and there are checks to pass (no vacuous pass)", () => {
    const r = run();
    expect(r.checks.length).toBeGreaterThanOrEqual(10);
    expect(failing(r.checks)).toEqual([]);
    expect(r.ok).toBe(true);
  });

  it("a fail result is never thrown: garbage input yields ok:false with failing checks", () => {
    const r = validateDataset({ manifest: null, questions: "nope", answers: 42, mapping: undefined }, fixtureIo);
    expect(r.ok).toBe(false);
    expect(failing(r.checks as CheckLike[]).length).toBeGreaterThan(0);
  });
});

describe("options (FR-1)", () => {
  it("3 options on general question 7 fails and names G-007", () => {
    const r = run((d) => findQuestion(d.questions, "G-007").options.pop());
    expect(r.ok).toBe(false);
    expectFailNaming(r.checks, "G-007");
  });

  it("5 options on general question 7 fails and names G-007", () => {
    const r = run((d) => findQuestion(d.questions, "G-007").options.push({ text: "Synthetische Antwort G-007 D" }));
    expect(r.ok).toBe(false);
    expectFailNaming(r.checks, "G-007");
  });

  it("an empty option text fails and names the question", () => {
    const r = run((d) => (findQuestion(d.questions, "G-008").options[1].text = ""));
    expect(r.ok).toBe(false);
    expectFailNaming(r.checks, "G-008");
  });
});

describe("Bundesland counts (FR-2)", () => {
  it("Hessen with 9 questions fails, names Hessen and the expected count 10", () => {
    const r = run((d) => (d.questions = d.questions.filter((q) => q.id !== "HE-07")));
    expect(r.ok).toBe(false);
    const hessen = failing(r.checks).filter((c) => c.ids.includes("Hessen"));
    expect(hessen.length, "a failing check names Hessen").toBeGreaterThan(0);
    expect(hessen.some((c) => String(c.expected).includes("10"))).toBe(true);
  });
});

describe("answer key (FR-3)", () => {
  it("a question with no correct option fails and names it", () => {
    const r = run((d) => (d.answers = d.answers.filter((a) => a.id !== "G-012")));
    expect(r.ok).toBe(false);
    expectFailNaming(r.checks, "G-012");
  });

  it("a question with two correct options fails and names it", () => {
    const r = run((d) => {
      const a = d.answers.find((x) => x.id === "BY-04")!;
      d.answers.push({ id: "BY-04", correct: (a.correct + 1) % 4 });
    });
    expect(r.ok).toBe(false);
    expectFailNaming(r.checks, "BY-04");
  });

  it("a correct index of 4 fails and names the question", () => {
    const r = run((d) => (d.answers.find((x) => x.id === "G-013")!.correct = 4));
    expect(r.ok).toBe(false);
    expectFailNaming(r.checks, "G-013");
  });
});

describe("image text alternatives and files (FR-4)", () => {
  it("an empty alt text on the question image of G-055 fails and names G-055", () => {
    const r = run((d) => (findQuestion(d.questions, "G-055").image!.alt = ""));
    expect(r.ok).toBe(false);
    expectFailNaming(r.checks, "G-055");
  });

  it("a missing question image file of G-055 fails and names G-055", () => {
    const io = { imageExists: (f: string) => f !== "images/G-055.png" && fixtureIo.imageExists(f) };
    const r = run(undefined, io);
    expect(r.ok).toBe(false);
    expectFailNaming(r.checks, "G-055");
  });

  it("an empty alt text on option C of BY-01 fails and names BY-01 with option C", () => {
    const r = run((d) => (findQuestion(d.questions, "BY-01").options[2].image!.alt = ""));
    expect(r.ok).toBe(false);
    expect(namesOption(failingIds(r.checks), "BY-01", "C"), JSON.stringify(failingIds(r.checks))).toBe(true);
  });

  it("a missing image file for option C of BY-01 fails and names BY-01 with option C", () => {
    const io = { imageExists: (f: string) => f !== "images/BY-01-3.png" && fixtureIo.imageExists(f) };
    const r = run(undefined, io);
    expect(r.ok).toBe(false);
    expect(namesOption(failingIds(r.checks), "BY-01", "C"), JSON.stringify(failingIds(r.checks))).toBe(true);
  });

  it("picture-option question G-209 with images on only 3 options fails and names G-209", () => {
    const r = run((d) => delete findQuestion(d.questions, "G-209").options[3].image);
    expect(r.ok).toBe(false);
    expectFailNaming(r.checks, "G-209");
  });

  it("a question image moved to an ID outside the FR-4 list fails and names that ID", () => {
    const r = run((d) => {
      const from = findQuestion(d.questions, "G-055");
      findQuestion(d.questions, "G-056").image = from.image;
      delete from.image;
    });
    expect(r.ok).toBe(false);
    expectFailNaming(r.checks, "G-056");
  });

  it("a question image removed from HE-08 fails and names HE-08", () => {
    const r = run((d) => delete findQuestion(d.questions, "HE-08").image);
    expect(r.ok).toBe(false);
    expectFailNaming(r.checks, "HE-08");
  });

  it("an image file referenced twice fails and names the referencing question", () => {
    const r = run((d) => (findQuestion(d.questions, "G-070").image!.file = "images/G-055.png"));
    expect(r.ok).toBe(false);
    expectFailNaming(r.checks, "G-070");
  });

  it("a question image file name that breaks the images/<id>.png rule fails and names the ID", () => {
    const io = { imageExists: () => true };
    const r = run((d) => (findQuestion(d.questions, "G-130").image!.file = "images/bild-130.png"), io);
    expect(r.ok).toBe(false);
    expectFailNaming(r.checks, "G-130");
  });

  it("an option image file name that breaks the images/<id>-<n>.png rule fails and names ID and letter", () => {
    const io = { imageExists: () => true };
    // option C must be images/BY-01-3.png; -4 belongs to option D
    const r = run((d) => (findQuestion(d.questions, "BY-01").options[2].image!.file = "images/BY-01-C.png"), io);
    expect(r.ok).toBe(false);
    expect(namesOption(failingIds(r.checks), "BY-01", "C"), JSON.stringify(failingIds(r.checks))).toBe(true);
  });
});

describe("image totals (FR-4: 43 / 24 / 19 × 4 / 100)", () => {
  it("23 question images (one removed) fails the 24, 43 and 100 totals", () => {
    const r = run((d) => delete findQuestion(d.questions, "SN-08").image);
    expect(r.ok).toBe(false);
    const expectedValues = failing(r.checks).map((c) => String(c.expected));
    expect(expectedValues.some((e) => e.includes("24"))).toBe(true);
    expect(expectedValues.some((e) => e.includes("43"))).toBe(true);
    expect(expectedValues.some((e) => e.includes("100"))).toBe(true);
  });

  it("18 picture-option questions (all option images of G-226 removed) fails the 19 × 4 total and names G-226", () => {
    const r = run((d) => findQuestion(d.questions, "G-226").options.forEach((o) => delete o.image));
    expect(r.ok).toBe(false);
    expect(failing(r.checks).some((c) => String(c.expected).includes("19"))).toBe(true);
    expectFailNaming(r.checks, "G-226");
  });

  it("a question carrying both a question image and option images fails and names it", () => {
    const r = run((d) => (findQuestion(d.questions, "G-021").image = { file: "images/G-021.png", alt: "Synthetische Bildbeschreibung G-021" }));
    expect(r.ok).toBe(false);
    expectFailNaming(r.checks, "G-021");
  });
});

describe("question counts (FR-1, FR-2)", () => {
  it("459 questions (G-300 removed) fails the 460 total and names the missing G-300", () => {
    const r = run((d) => (d.questions = d.questions.filter((q) => q.id !== "G-300")));
    expect(r.ok).toBe(false);
    expect(failing(r.checks).some((c) => String(c.expected).includes("460"))).toBe(true);
    expectFailNaming(r.checks, "G-300");
  });

  it("a duplicate general number fails and names the duplicated ID", () => {
    const r = run((d) => (findQuestion(d.questions, "G-010").number = 9));
    expect(r.ok).toBe(false);
    expect(failingIds(r.checks).some((id) => id === "G-009" || id === "G-010")).toBe(true);
  });
});

describe("topic mapping (FR-7, FR-8)", () => {
  it("an unmapped general question fails and names it", () => {
    const r = run((d) => (d.mapping.entries = d.mapping.entries.filter((e) => e.id !== "G-100")));
    expect(r.ok).toBe(false);
    expectFailNaming(r.checks, "G-100");
  });

  it("an unknown topic key fails and names the ID and invalid field without echoing its value", () => {
    const r = run((d) => (d.mapping.entries.find((e) => e.id === "G-101")!.topic = "wirtschaft"));
    expect(r.ok).toBe(false);
    expectFailNaming(r.checks, "G-101");
    expect(JSON.stringify(failing(r.checks))).toContain("invalid topic");
    expect(JSON.stringify(failing(r.checks))).not.toContain("wirtschaft");
  });

  it("a duplicate mapping ID fails and names it", () => {
    const r = run((d) => d.mapping.entries.push({ id: "G-102", topic: "politik", flag: "none" }));
    expect(r.ok).toBe(false);
    expectFailNaming(r.checks, "G-102");
  });

  it("a mapping ID not in the dataset fails and names it", () => {
    const r = run((d) => d.mapping.entries.push({ id: "G-301", topic: "politik", flag: "none" }));
    expect(r.ok).toBe(false);
    expectFailNaming(r.checks, "G-301");
  });

  it("a Land ID given a general topic fails and names it (FR-8)", () => {
    const r = run((d) => d.mapping.entries.push({ id: "BY-03", topic: "politik", flag: "none" }));
    expect(r.ok).toBe(false);
    expectFailNaming(r.checks, "BY-03");
  });

  it("without a mapping the dataset-intrinsic checks still run and pass (ingest step 7)", () => {
    const d = readFixture();
    const r = validateDataset({ manifest: d.manifest, questions: d.questions, answers: d.answers }, fixtureIo);
    expect(r.checks.length).toBeGreaterThanOrEqual(8);
    expect(failing(r.checks as CheckLike[])).toEqual([]);
  });
});

describe("manifest (design: declared counts are checked, not trusted)", () => {
  it("manifest counts that differ from the constants fail a manifest check", () => {
    const r = run((d) => (d.manifest.counts.questions = 461));
    expect(r.ok).toBe(false);
    expect(failing(r.checks).some((c) => /manifest/i.test(c.name))).toBe(true);
  });

  it("a manifest declaring 99 image files fails a manifest check", () => {
    const r = run((d) => (d.manifest.counts.imageFiles = 99));
    expect(r.ok).toBe(false);
    expect(failing(r.checks).some((c) => /manifest/i.test(c.name))).toBe(true);
  });
});

// @trace NFR-32, FR-1, FR-2, FR-3, FR-4, FR-7, FR-8
