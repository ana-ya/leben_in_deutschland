/** @vitest-environment happy-dom */
// PR #4 review r1 — focus management of the main shell and the language dialog S11c.
//   4846092860  focus moves to the page h1 (tabindex=-1) after a destination is activated
//               (openspec/specs/app-shell/spec.md "Focus moves to the heading after navigation")
//   4846092876  the skip link targets the page h1 (spec "Skip link")
//   4846092785  focus returns to the opener on EVERY dismissal: close button, backdrop, Escape, selection
//               (spec "Dialog focus returns to the opener"; Klar Dialog: "focus ... returns to the opener")
//   4846092894  focus returns to the button that actually opened the dialog (side-nav vs top-bar button)
// Focus trap (4846092805) and arrow-key draft (4846092822) need real browser keyboard/radio
// semantics and are asserted in e2e/app-shell-focus.spec.ts.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Shell } from "./Shell.tsx";

let root: Root;
let container: HTMLElement;

beforeEach(async () => {
  window.localStorage.clear();
  document.documentElement.lang = "de";
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => { root.render(<Shell />); });
});
afterEach(async () => {
  await act(async () => { root.unmount(); });
  container.remove();
  window.localStorage.clear();
});

/** Lets requestAnimationFrame / microtask-scheduled focus moves settle. */
async function settle() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 50));
  });
}
/** A real pointer activation: pointer/mouse down+up, then a click with detail=1 (not keyboard). */
function pointerClick(el: HTMLElement) {
  const init = { bubbles: true, cancelable: true, composed: true, button: 0, detail: 1 };
  el.dispatchEvent(new PointerEvent("pointerdown", { ...init, pointerType: "mouse" }));
  el.dispatchEvent(new MouseEvent("mousedown", init));
  el.dispatchEvent(new PointerEvent("pointerup", { ...init, pointerType: "mouse" }));
  el.dispatchEvent(new MouseEvent("mouseup", init));
  el.dispatchEvent(new MouseEvent("click", init));
}
const dialog = () => container.querySelector('[role="dialog"]') as HTMLElement | null;
const sideNavButton = () => container.querySelector('[data-testid="side-nav"] button[aria-haspopup="dialog"]') as HTMLButtonElement;
const topBarButton = () => container.querySelector('header button[aria-haspopup="dialog"]') as HTMLButtonElement;
const h1 = () => container.querySelector("main h1") as HTMLHeadingElement;

async function openFrom(button: HTMLButtonElement) {
  button.focus();
  await act(async () => { button.click(); });
  await settle();
  expect(dialog()).not.toBeNull();
}

// @trace FR-14, NFR-19
describe("main shell focus (PR #4 r1)", () => {
  it("4846092860: activating a destination moves focus to the new page h1, which has tabindex=-1", async () => {
    const progress = [...container.querySelectorAll('[data-testid="side-nav"] a')].find((a) => a.textContent === "Fortschritt") as HTMLAnchorElement;
    progress.focus();
    await act(async () => { progress.click(); });
    await settle();
    expect(h1().textContent).toBe("Fortschritt");
    expect(h1().getAttribute("tabindex")).toBe("-1");
    expect(document.activeElement).toBe(h1());
  });

  it("4846092860: focus is not moved on first load (guard for the fix)", () => {
    expect(document.activeElement).toBe(document.body);
  });

  it("4846092876: the skip link targets the page h1, and the h1 is programmatically focusable", () => {
    const skip = [...container.querySelectorAll("a")].find((a) => a.textContent === "Zum Inhalt springen") as HTMLAnchorElement;
    expect(skip).toBeDefined();
    const href = skip.getAttribute("href") ?? "";
    expect(href.startsWith("#")).toBe(true);
    const target = container.querySelector(`[id="${href.slice(1)}"]`);
    expect(target).toBe(h1());
    expect(h1().getAttribute("tabindex")).toBe("-1");
  });
});

describe.each([
  ["side-nav (>= 1024 px)", sideNavButton],
  ["top bar (< 1024 px)", topBarButton],
])("language dialog focus restoration from the %s button (PR #4 r1)", (_label, opener) => {
  it("4846092785: close button returns focus to the opener", async () => {
    await openFrom(opener());
    const close = dialog()!.querySelector('button[aria-label="Schließen"]') as HTMLButtonElement;
    await act(async () => { pointerClick(close); });
    await settle();
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(opener());
  });

  it("4846092785: backdrop returns focus to the opener", async () => {
    await openFrom(opener());
    const backdrop = dialog()!.parentElement as HTMLElement;
    await act(async () => { backdrop.dispatchEvent(new MouseEvent("mousedown", { bubbles: true })); });
    await settle();
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(opener());
  });

  it("4846092785/4846092894: Escape returns focus to the button that opened the dialog", async () => {
    await openFrom(opener());
    await act(async () => {
      (document.activeElement ?? document).dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    });
    await settle();
    expect(dialog()).toBeNull();
    expect(document.documentElement.lang).toBe("de");
    expect(document.activeElement).toBe(opener());
  });

  it("4846092785/4846092894: pointer selection applies at once, closes and returns focus to the opener", async () => {
    await openFrom(opener());
    const english = dialog()!.querySelector('input[type="radio"][value="en"]') as HTMLInputElement;
    await act(async () => { pointerClick(english); });
    await settle();
    expect(dialog()).toBeNull();
    expect(document.documentElement.lang).toBe("en");
    expect(document.activeElement).toBe(opener());
  });
});
