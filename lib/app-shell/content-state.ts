import type { LoadResult } from "../content/loader.ts";

export type ContentScreen = { kind: "setup" } | { kind: "shell" };

export function screenForContent(result: LoadResult): ContentScreen {
  return result.status === "ok" ? { kind: "shell" } : { kind: "setup" };
}
