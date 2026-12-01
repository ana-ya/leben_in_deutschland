// Dataset schema: the single source of truth (design § Data model, S1-5, S1-6, S1-9).
// The JSON Schema copies in content/schema/ are generated from these by `npm run content:generate`.
// Zod refinements (all-or-none option images, one image kind per question) have no JSON Schema
// equivalent; validate.ts re-checks them by ID (NFR-32).
import { z } from "zod";
import { OPTION_LETTERS } from "./images.ts";
import { TOPIC_FLAGS, TOPIC_KEYS } from "./topics.ts";

/** Non-empty and not only whitespace (expressible as a JSON Schema pattern). */
const nonBlank = () => z.string().regex(/\S/, "must not be empty");

export const questionIdSchema = z.string().regex(/^(G-\d{3}|[A-Z]{2}-\d{2})$/, "must be a question ID like G-001 or BY-01");

/**
 * SEC-8: an image file name is `images/<ID>.png` or `images/<ID>-<1-4>.png` and nothing else, so a dataset
 * can never make the loader probe a path outside its images folder ("../", absolute, sub-folders).
 */
export const IMAGE_FILE_PATTERN = /^images\/(G-[0-9]{3}|[A-Z]{2}-(0[1-9]|10))(-[1-4])?\.png$/;

export const imageSchema = z.strictObject({
  /** Relative to the dataset directory: `images/<id>.png` or `images/<id>-<n>.png` (SEC-8). */
  file: z.string().regex(IMAGE_FILE_PATTERN, "must be images/<question ID>.png or images/<question ID>-<1-4>.png"),
  /** The German text alternative (FR-4). */
  alt: nonBlank(),
});

export const optionSchema = z.strictObject({
  text: nonBlank(),
  image: imageSchema.optional(),
});

export const questionSchema = z
  .strictObject({
    id: questionIdSchema,
    part: z.enum(["general", "bundesland"]),
    number: z.int().min(1).max(300),
    land: nonBlank().optional(),
    text: nonBlank(),
    options: z.array(optionSchema).length(4),
    image: imageSchema.optional(),
  })
  .superRefine((q, ctx) => {
    const withImage = q.options.filter((o) => o.image).length;
    if (withImage !== 0 && withImage !== q.options.length) {
      ctx.addIssue({ code: "custom", message: "all 4 options or none carry an image", path: ["options"] });
    }
    if (q.image && withImage > 0) {
      ctx.addIssue({ code: "custom", message: "a question never has both a question image and option images", path: ["image"] });
    }
    if (q.part === "bundesland" && !q.land) {
      ctx.addIssue({ code: "custom", message: "a Bundesland question names its Land", path: ["land"] });
    }
    if (q.part === "general" && q.land !== undefined) {
      ctx.addIssue({ code: "custom", message: "a general question has no Land", path: ["land"] });
    }
  });

export const questionsSchema = z.array(questionSchema);

export const answerSchema = z.strictObject({
  id: questionIdSchema,
  correct: z.int().min(0).max(3),
});

export const answersSchema = z.array(answerSchema);

export const countsSchema = z.strictObject({
  questions: z.int().min(0),
  general: z.int().min(0),
  bundesland: z.int().min(0),
  imageQuestions: z.int().min(0),
  questionImages: z.int().min(0),
  pictureOptionQuestions: z.int().min(0),
  imageFiles: z.int().min(0),
});

export const manifestSchema = z.strictObject({
  schemaVersion: z.literal(1),
  kind: z.enum(["generated", "fixture"]),
  catalogueStand: nonBlank(),
  counts: countsSchema,
});

export const topicMappingEntrySchema = z.strictObject({
  id: questionIdSchema,
  topic: z.enum(TOPIC_KEYS),
  flag: z.enum(TOPIC_FLAGS),
});

export const topicMappingSchema = z.strictObject({
  schemaVersion: z.literal(1),
  entries: z.array(topicMappingEntrySchema),
});

/** content/local/answer-resolutions.json (FR-89, OD-5). Git-ignored; never committed. */
export const answerResolutionsSchema = z.strictObject({
  schemaVersion: z.literal(1),
  resolutions: z.array(
    z.strictObject({
      id: questionIdSchema,
      correct: z.enum(OPTION_LETTERS),
    }),
  ),
  imageDescriptions: z
    .array(
      z.strictObject({
        /** `<id>` for a question image, `<id>-<n>` for option image n (the file name without `.png`). */
        image: z.string().regex(/^(G-\d{3}|[A-Z]{2}-\d{2})(-[1-4])?$/, "must be an image key like G-055 or BY-01-2"),
        alt: z.string(),
      }),
    )
    .default([]),
});
