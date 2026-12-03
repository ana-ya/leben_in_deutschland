// Types inferred from the zod schemas (the schemas are the source of truth).
import type { z } from "zod";
import type {
  answerResolutionsSchema,
  answerSchema,
  imageSchema,
  manifestSchema,
  optionSchema,
  questionSchema,
  topicMappingEntrySchema,
  topicMappingSchema,
} from "./schema.ts";
import type { BUNDESLAND_TOPIC, TopicKey } from "./topics.ts";

export type Image = z.infer<typeof imageSchema>;
export type Option = z.infer<typeof optionSchema>;
export type Question = z.infer<typeof questionSchema>;
export type Answer = z.infer<typeof answerSchema>;
export type Manifest = z.infer<typeof manifestSchema>;
export type TopicMappingEntry = z.infer<typeof topicMappingEntrySchema>;
export type TopicMapping = z.infer<typeof topicMappingSchema>;
export type AnswerResolutions = z.infer<typeof answerResolutionsSchema>;

/** A question as the app sees it: with its topic (a general topic key or "Bundesland", FR-8). */
export type LoadedQuestion = Question & { topic: TopicKey | typeof BUNDESLAND_TOPIC };

/** One structural check (design § Data model). IDs name questions ("G-007"), options ("BY-01 C"),
 *  Länder ("Hessen"), files or mapping IDs — never content text. */
export interface CheckResult {
  name: string;
  expected: string;
  actual: string;
  status: "pass" | "fail";
  ids: string[];
}

export interface Dataset {
  manifest: Manifest;
  questions: LoadedQuestion[];
  answers: Answer[];
}
