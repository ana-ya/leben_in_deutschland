// Task 2.1 — dataset schema (design § Data model; S1-5, S1-6, S1-9).
// Contract for lib/content/schema.ts (task 1.6): exports the zod schemas
//   imageSchema {file, alt}, optionSchema {text, image?}, questionSchema,
//   answerSchema {id, correct 0..3}, answersSchema, manifestSchema,
//   topicMappingSchema {schemaVersion:1, entries:[strict {id, topic, flag}]}
// and the constants modules lands.ts (LANDS), topics.ts (TOPIC_KEYS,
// BUNDESLAND_TOPIC) and images.ts (QUESTION_IMAGE_IDS, PICTURE_OPTION_IDS).
import { describe, expect, it } from "vitest";
import {
  answerSchema,
  answersSchema,
  imageSchema,
  manifestSchema,
  optionSchema,
  questionSchema,
  topicMappingSchema,
} from "./schema.ts";
import { LANDS } from "./lands.ts";
import { BUNDESLAND_TOPIC, TOPIC_KEYS } from "./topics.ts";
import { PICTURE_OPTION_IDS, QUESTION_IMAGE_IDS } from "./images.ts";
import { LAND_CODES, LAND_NAMES, SPEC_PICTURE_OPTION_IDS, SPEC_QUESTION_IMAGE_IDS } from "../../tests/helpers/content-fixture.ts";

const opts = (id: string) => ["A", "B", "C", "D"].map((l) => ({ text: `Synthetische Antwort ${id} ${l}` }));

const plain = {
  id: "G-001",
  part: "general",
  number: 1,
  text: "Synthetische Frage G-001",
  options: opts("G-001"),
};

const withQuestionImage = {
  id: "BY-08",
  part: "bundesland",
  number: 8,
  land: "Bayern",
  text: "Synthetische Frage BY-08",
  options: opts("BY-08"),
  image: { file: "images/BY-08.png", alt: "Synthetische Bildbeschreibung BY-08" },
};

const pictureOptions = {
  id: "G-021",
  part: "general",
  number: 21,
  text: "Synthetische Frage G-021",
  options: ["A", "B", "C", "D"].map((l, i) => ({
    text: `Synthetische Antwort G-021 ${l}`,
    image: { file: `images/G-021-${i + 1}.png`, alt: `Synthetische Bildbeschreibung G-021 ${l}` },
  })),
};

describe("schema: valid shapes (FR-1, FR-2, FR-4)", () => {
  it("accepts a plain question with 4 text options", () => {
    expect(questionSchema.safeParse(plain).success).toBe(true);
  });

  it("accepts a question-image question (image on the question, none on the options)", () => {
    expect(questionSchema.safeParse(withQuestionImage).success).toBe(true);
  });

  it("accepts a picture-option question (an image on each of the 4 options, no question image)", () => {
    expect(questionSchema.safeParse(pictureOptions).success).toBe(true);
  });

  it("accepts an image {file, alt} and an option {text, image?}", () => {
    expect(imageSchema.safeParse({ file: "images/G-055.png", alt: "Synthetische Bildbeschreibung G-055" }).success).toBe(true);
    expect(optionSchema.safeParse({ text: "Synthetische Antwort G-001 A" }).success).toBe(true);
  });

  it("accepts answers with correct indexes 0 and 3 (boundaries)", () => {
    expect(answersSchema.safeParse([{ id: "G-001", correct: 0 }, { id: "G-002", correct: 3 }]).success).toBe(true);
  });

  it("accepts a topic mapping with the 3 topic keys and the 3 flags (S1-9)", () => {
    const r = topicMappingSchema.safeParse({
      schemaVersion: 1,
      entries: [
        { id: "G-001", topic: "politik", flag: "none" },
        { id: "G-002", topic: "geschichte", flag: "low-confidence" },
        { id: "G-003", topic: "gesellschaft", flag: "ambiguous" },
      ],
    });
    expect(r.success).toBe(true);
  });

  it("accepts a manifest with kind fixture or generated", () => {
    const counts = {
      questions: 460,
      general: 300,
      bundesland: 160,
      imageQuestions: 43,
      questionImages: 24,
      pictureOptionQuestions: 19,
      imageFiles: 100,
    };
    for (const kind of ["fixture", "generated"]) {
      expect(manifestSchema.safeParse({ schemaVersion: 1, kind, catalogueStand: "07.05.2025", counts }).success).toBe(true);
    }
    expect(manifestSchema.safeParse({ schemaVersion: 1, kind: "other", catalogueStand: "07.05.2025", counts }).success).toBe(false);
  });
});

describe("schema: rejections", () => {
  it("rejects a mapping entry with an extra field (strict entries, FR-7: IDs only)", () => {
    const r = topicMappingSchema.safeParse({
      schemaVersion: 1,
      entries: [{ id: "G-001", topic: "politik", flag: "none", text: "Synthetische Frage G-001" }],
    });
    expect(r.success).toBe(false);
  });

  it("rejects an answer index of 4 (FR-3) and of -1", () => {
    expect(answerSchema.safeParse({ id: "G-001", correct: 4 }).success).toBe(false);
    expect(answerSchema.safeParse({ id: "G-001", correct: -1 }).success).toBe(false);
    expect(answerSchema.safeParse({ id: "G-001", correct: 1.5 }).success).toBe(false);
  });

  it("rejects a question with images on only 3 of its 4 options (all-or-none, FR-4)", () => {
    const broken = structuredClone(pictureOptions);
    delete (broken.options[3] as { image?: unknown }).image;
    expect(questionSchema.safeParse(broken).success).toBe(false);
  });

  it("rejects a question with both a question image and option images (FR-4)", () => {
    const broken = { ...structuredClone(pictureOptions), image: { file: "images/G-021.png", alt: "Synthetische Bildbeschreibung G-021" } };
    expect(questionSchema.safeParse(broken).success).toBe(false);
  });

  it("rejects an image with an empty or blank alt text (FR-4)", () => {
    expect(imageSchema.safeParse({ file: "images/G-055.png", alt: "" }).success).toBe(false);
    expect(imageSchema.safeParse({ file: "images/G-055.png", alt: "   " }).success).toBe(false);
    expect(imageSchema.safeParse({ file: "images/G-055.png" }).success).toBe(false);
  });

  it("rejects a topic key outside politik, geschichte, gesellschaft (S1-9) — including the derived 'Bundesland'", () => {
    for (const topic of ["wirtschaft", "Bundesland", "Politik", ""]) {
      const r = topicMappingSchema.safeParse({ schemaVersion: 1, entries: [{ id: "G-001", topic, flag: "none" }] });
      expect(r.success, `topic ${JSON.stringify(topic)}`).toBe(false);
    }
  });

  it("rejects a mapping flag outside none, low-confidence, ambiguous", () => {
    const r = topicMappingSchema.safeParse({ schemaVersion: 1, entries: [{ id: "G-001", topic: "politik", flag: "unsure" }] });
    expect(r.success).toBe(false);
  });

  it("rejects a question with 3 or 5 options (FR-1)", () => {
    expect(questionSchema.safeParse({ ...plain, options: opts("G-001").slice(0, 3) }).success).toBe(false);
    expect(questionSchema.safeParse({ ...plain, options: [...opts("G-001"), { text: "Synthetische Antwort G-001 E" }] }).success).toBe(false);
  });

  it("rejects an empty option text and an empty question text (FR-1)", () => {
    const emptyOption = structuredClone(plain);
    emptyOption.options[2].text = "";
    expect(questionSchema.safeParse(emptyOption).success).toBe(false);
    expect(questionSchema.safeParse({ ...plain, text: "" }).success).toBe(false);
  });
});

describe("constants (FR-2, FR-4, FR-7, S1-5, S1-9)", () => {
  it("LANDS lists the 16 Länder with their ISO 3166-2 codes and German names, in catalogue order", () => {
    expect(LANDS.map((l) => l.code)).toEqual([...LAND_CODES]);
    expect(LANDS.map((l) => l.name)).toEqual([...LAND_NAMES]);
  });

  it("TOPIC_KEYS are exactly politik, geschichte, gesellschaft; Land questions use the derived topic 'Bundesland'", () => {
    expect([...TOPIC_KEYS]).toEqual(["politik", "geschichte", "gesellschaft"]);
    expect(BUNDESLAND_TOPIC).toBe("Bundesland");
  });

  it("images.ts pins the 24 question-image IDs and the 19 picture-option IDs", () => {
    expect([...QUESTION_IMAGE_IDS].sort()).toEqual([...SPEC_QUESTION_IMAGE_IDS].sort());
    expect([...PICTURE_OPTION_IDS].sort()).toEqual([...SPEC_PICTURE_OPTION_IDS].sort());
    expect(QUESTION_IMAGE_IDS).toHaveLength(24);
    expect(PICTURE_OPTION_IDS).toHaveLength(19);
  });
});

// @trace FR-1, FR-2, FR-3, FR-4, FR-7, FR-88
