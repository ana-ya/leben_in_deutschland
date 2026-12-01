// Task 7.1 (review round 1) — SEC-8: image file names are restricted by the schema, and a reference that
// fails the name check is never probed on the file system (design D5 "SEC-8 image names"; spec
// question-catalogue "Image file name outside the naming rule is rejected without a file probe").
// Rule: image.file is `images/<ID>.png` or `images/<ID>-<1-4>.png`, ID = ^(G-[0-9]{3}|[A-Z]{2}-(0[1-9]|10))$.
// The loader's file-existence probe is the injected I/O of validate.ts (`imageExists`), which the
// loader wires to the file system; the spy below stands in for it.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { imageSchema, questionSchema } from "./schema.ts";
import { validateDataset } from "./validate.ts";
import { loadContent } from "./loader.ts";
import {
  copyFixtureTo,
  failingIds,
  findQuestion,
  imageExistsIn,
  makeTempDir,
  readFixture,
  writeJson,
  type CheckLike,
  type JsonQuestion,
} from "../../tests/helpers/content-fixture.ts";

const BAD = ["../outside.png", "images/G-055.png/../../x.png"];

const g055 = {
  id: "G-055",
  part: "general",
  number: 55,
  text: "Synthetische Frage G-055",
  options: ["A", "B", "C", "D"].map((l) => ({ text: `Synthetische Antwort G-055 ${l}` })),
  image: { file: "images/G-055.png", alt: "Synthetische Bildbeschreibung G-055" },
};

describe("schema: image file names (SEC-8)", () => {
  it.each(BAD)("questionSchema rejects G-055 with image.file %j", (file) => {
    const r = questionSchema.safeParse({ ...g055, image: { ...g055.image, file } });
    expect(r.success).toBe(false);
  });

  it.each([
    "/etc/G-055.png",
    "images\\G-055.png",
    "images/G-055.PNG",
    "images/g-055.png",
    "images/G-55.png",
    "images/G-055-5.png",
    "images/G-055-0.png",
    "images/BY-11.png",
    "images/BY-00.png",
    "images/sub/G-055.png",
    "images/G-055.png.png",
    "images/G-055.svg",
    "G-055.png",
    "./images/G-055.png",
    "images/G-055.png\u0000",
    "images/G-055.png ",
  ])("imageSchema rejects %j", (file) => {
    expect(imageSchema.safeParse({ file, alt: "Synthetische Bildbeschreibung G-055" }).success).toBe(false);
  });

  it.each(["images/G-055.png", "images/G-300.png", "images/BY-01-3.png", "images/TH-10.png", "images/BW-08.png", "images/G-021-1.png", "images/G-021-4.png"])(
    "imageSchema accepts %j",
    (file) => {
      expect(imageSchema.safeParse({ file, alt: "Synthetische Bildbeschreibung" }).success).toBe(true);
    },
  );
});

describe("validate: a rejected reference names G-055 and is never probed (SEC-8)", () => {
  it.each(BAD)("image.file %j: a failing check names G-055 and imageExists is not called with it", (file) => {
    const d = readFixture();
    findQuestion(d.questions, "G-055").image!.file = file;
    const real = imageExistsIn();
    const calls: string[] = [];
    const spy = (f: string) => {
      calls.push(f);
      return real(f);
    };
    const r = validateDataset(d, { imageExists: spy });
    expect(r.ok).toBe(false);
    expect(failingIds(r.checks as CheckLike[])).toContain("G-055");
    expect(calls, "the I/O port is used for the valid references (control)").toContain("images/G-070.png");
    expect(calls, "no file-system probe for the rejected reference").not.toContain(file);
    expect(calls.some((c) => c.includes(".."))).toBe(false);
  });

  it("an option image with a traversal name (BY-01 option C) names BY-01 and is not probed", () => {
    const d = readFixture();
    findQuestion(d.questions, "BY-01").options[2].image!.file = "../../BY-01-3.png";
    const calls: string[] = [];
    const r = validateDataset(d, { imageExists: (f) => (calls.push(f), imageExistsIn()(f)) });
    expect(failingIds(r.checks as CheckLike[]).some((id) => id.startsWith("BY-01"))).toBe(true);
    expect(calls).not.toContain("../../BY-01-3.png");
  });
});

describe("loader: a rejected reference makes the dataset incomplete, naming G-055 (SEC-8)", () => {
  const tmp = makeTempDir("lid-sec8-");
  afterAll(() => tmp.cleanup());

  it.each(BAD)("image.file %j → status incomplete with G-055 among the failure IDs", async (file) => {
    const dir = copyFixtureTo(join(tmp.dir, `copy-${BAD.indexOf(file)}`));
    const qs = JSON.parse(readFileSync(join(dir, "questions.json"), "utf8")) as JsonQuestion[];
    findQuestion(qs, "G-055").image!.file = file;
    writeJson(join(dir, "questions.json"), qs);
    const r = await loadContent({ dir });
    expect(r.status).toBe("incomplete");
    if (r.status === "incomplete") expect(r.failures.flatMap((f) => f.ids)).toContain("G-055");
  });
});

// @trace FR-4
