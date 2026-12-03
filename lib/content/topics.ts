// The three general topics (FR-7, S1-9). Keys are the mapping values; labels are the BAMF topic names.
// Land questions carry the derived topic "Bundesland", which is never a mapping key (FR-8).

export const TOPIC_KEYS = ["politik", "geschichte", "gesellschaft"] as const;

export type TopicKey = (typeof TOPIC_KEYS)[number];

export const TOPIC_LABELS: Readonly<Record<TopicKey, string>> = {
  politik: "Leben in der Demokratie",
  geschichte: "Geschichte und Verantwortung",
  gesellschaft: "Mensch und Gesellschaft",
};

export const BUNDESLAND_TOPIC = "Bundesland" as const;

export const TOPIC_FLAGS = ["none", "low-confidence", "ambiguous"] as const;

export type TopicFlag = (typeof TOPIC_FLAGS)[number];

export function isTopicKey(value: unknown): value is TopicKey {
  return typeof value === "string" && (TOPIC_KEYS as readonly string[]).includes(value);
}
