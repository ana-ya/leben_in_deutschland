// FR-4 image structure (amended, S1-5): which questions carry images. The IDs are structural,
// not content; they are shared by the generated dataset and the synthetic fixture.
import { LAND_CODES, landQuestionId } from "./lands.ts";

/** 24 questions with one question image: 8 general plus `<Land>-08` for every Land. */
export const QUESTION_IMAGE_IDS: readonly string[] = [
  "G-055",
  "G-070",
  "G-130",
  "G-176",
  "G-181",
  "G-187",
  "G-216",
  "G-235",
  ...LAND_CODES.map((code) => landQuestionId(code, 8)),
];

/** 19 questions whose 4 options are pictures ("Bild 1" to "Bild 4"): 3 general plus `<Land>-01`. */
export const PICTURE_OPTION_IDS: readonly string[] = ["G-021", "G-209", "G-226", ...LAND_CODES.map((code) => landQuestionId(code, 1))];

export const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

/** Expected dataset counts (manifest counts are checked against these, never trusted). */
export const EXPECTED_COUNTS = {
  questions: 460,
  general: 300,
  bundesland: 160,
  imageQuestions: 43,
  questionImages: 24,
  pictureOptionQuestions: 19,
  imageFiles: 100,
} as const;

/** Image key of a question image: the question ID (`G-055`). */
export function questionImageKey(id: string): string {
  return id;
}

/** Image key of option `index` (0–3): `<id>-<n>` with n = 1–4 (`BY-01-3` is option C). */
export function optionImageKey(id: string, index: number): string {
  return `${id}-${index + 1}`;
}

/** The dataset-relative file of an image key (`images/G-055.png`). */
export function imageFile(key: string): string {
  return `images/${key}.png`;
}
