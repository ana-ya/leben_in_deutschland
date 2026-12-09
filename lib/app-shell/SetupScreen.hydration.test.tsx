/** @vitest-environment happy-dom */
// PR #4 review r1, finding 4846092839: S0 must hydrate without a mismatch when the stored app
// language is en/ru. The server cannot see localStorage, so server HTML and the FIRST client render
// must both use the default (de); the stored locale is applied after mount
// (openspec/specs/content-ingestion/spec.md "Setup screen in English" / "Setup screen in Russian").
import { act } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { SetupScreen } from "./SetupScreen.tsx";

let root: Root | null = null;
let container: HTMLElement | null = null;
afterEach(async () => {
  if (root) await act(async () => { root!.unmount(); });
  container?.remove();
  root = null;
  container = null;
  window.localStorage.clear();
});

// @trace FR-86, FR-14
describe.each([
  ["en", "Content missing", "Reload"],
  ["ru", "Нет содержимого", "Перезагрузить"],
] as const)("SetupScreen hydration with stored locale %s (PR #4 r1 / 4846092839)", (stored, title, reload) => {
  it("hydrates the server (default-locale) HTML without a recoverable hydration error, then applies the stored locale", async () => {
    window.localStorage.clear();
    // Server render: no window storage influence (the server never sees the learner's storage).
    const serverHtml = renderToString(<SetupScreen />);
    expect(serverHtml).toContain("Inhalte fehlen");

    window.localStorage.setItem("lid.app-language", stored);
    container = document.createElement("div");
    container.innerHTML = serverHtml;
    document.body.appendChild(container);
    const recoverable: unknown[] = [];
    await act(async () => {
      root = hydrateRoot(container!, <SetupScreen />, { onRecoverableError: (error) => { recoverable.push(error); } });
    });
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 20)); });

    expect(recoverable.map(String)).toEqual([]);
    expect(container.querySelector("h1")?.textContent).toBe(title);
    expect(container.querySelector("button")?.textContent).toContain(reload);
    expect(document.documentElement.lang).toBe(stored);
  });
});
