/** @vitest-environment happy-dom */
// Unit coverage of the language dialog S11c (openspec/specs/app-shell/spec.md "App language
// selection", "Dialog focus returns to the opener"; Klar Dialog + RadioList behaviour):
// - ONE dismissal path (close button, backdrop, Escape): discards the draft, calls onClose once and
//   returns focus to the opener.
// - Initial focus is the checked option.
// - Keyboard draft: a radio change after keyboard interaction only moves the draft; Enter applies
//   it; Escape discards it. A pointer selection applies at once.
// - Focus trap (KP-1): tabStops() keeps only visible, enabled, sequentially tabbable elements and one
//   stop per radio group; Tab / Shift+Tab wrap around inside the dialog.
// Native arrow-key radio movement needs a real browser and is asserted in e2e/app-shell-focus.spec.ts;
// here the keyboard draft is driven by a keydown followed by the radio change the browser would make.
import { act, createRef, type RefObject } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LanguageDialog, tabStops } from "./LanguageDialog.tsx";
import type { Locale } from "./messages.ts";

let root: Root;
let container: HTMLElement;
let opener: HTMLButtonElement;
let onChange: ReturnType<typeof vi.fn<(locale: Locale) => void>>;
let onClose: ReturnType<typeof vi.fn<() => void>>;

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

beforeEach(() => {
  opener = document.createElement("button");
  opener.textContent = "opener";
  document.body.appendChild(opener);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  onChange = vi.fn<(locale: Locale) => void>();
  onClose = vi.fn<() => void>();
});
afterEach(async () => {
  await act(async () => { root.unmount(); });
  container.remove();
  opener.remove();
  vi.restoreAllMocks();
});

async function mount(locale: Locale = "de", ref: RefObject<HTMLElement | null> = { current: opener }) {
  await act(async () => {
    root.render(<LanguageDialog locale={locale} onChange={onChange} onClose={onClose} opener={ref} />);
  });
}
async function settle() {
  await act(async () => { await new Promise((resolve) => setTimeout(resolve, 50)); });
}
const dialog = () => container.querySelector('[role="dialog"]') as HTMLElement;
const radio = (value: Locale) => container.querySelector(`input[type="radio"][value="${value}"]`) as HTMLInputElement;
const closeButton = () => dialog().querySelector("button") as HTMLButtonElement;
function key(target: EventTarget, k: string, init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...init });
  target.dispatchEvent(event);
  return event;
}
function pointerClick(el: HTMLElement) {
  const init = { bubbles: true, cancelable: true, composed: true, button: 0, detail: 1 };
  el.dispatchEvent(new PointerEvent("pointerdown", { ...init, pointerType: "mouse" }));
  el.dispatchEvent(new MouseEvent("mousedown", init));
  el.dispatchEvent(new MouseEvent("click", init));
}
/** What a browser does on ArrowDown/ArrowUp in a radio group: keydown, then the next radio is checked. */
async function arrowTo(from: HTMLElement, value: Locale, k = "ArrowDown") {
  await act(async () => {
    key(from, k);
    radio(value).click();
  });
}

// @trace FR-14, NFR-19
describe("LanguageDialog initial focus", () => {
  it.each<Locale>(["de", "en", "ru"])("focuses the checked option (%s) on open", async (locale) => {
    await mount(locale);
    expect(radio(locale).checked).toBe(true);
    expect(document.activeElement).toBe(radio(locale));
  });

  it("is a modal dialog labelled by its title", async () => {
    await mount();
    expect(dialog().getAttribute("aria-modal")).toBe("true");
    const title = container.querySelector(`#${dialog().getAttribute("aria-labelledby")}`);
    expect(title).not.toBeNull();
    expect(container.querySelectorAll('input[type="radio"][name="app-language"]')).toHaveLength(3);
  });
});

// @trace FR-14, NFR-19
describe("LanguageDialog keyboard draft", () => {
  it("arrow keys move the draft without applying it", async () => {
    await mount("de");
    await arrowTo(radio("de"), "en");
    expect(radio("en").checked).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
    await arrowTo(radio("en"), "ru");
    expect(radio("ru").checked).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("Enter applies the current draft once, closes and returns focus to the opener", async () => {
    await mount("de");
    await arrowTo(radio("de"), "ru");
    await act(async () => { key(radio("ru"), "Enter"); });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("ru");
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(opener);
  });

  it("Enter without moving applies the unchanged locale", async () => {
    await mount("en");
    await act(async () => { key(radio("en"), "Enter"); });
    expect(onChange).toHaveBeenCalledWith("en");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("Escape discards the draft: onChange is never called, onClose once, focus returns to the opener", async () => {
    await mount("de");
    await arrowTo(radio("de"), "en");
    await act(async () => { key(radio("en"), "Escape"); });
    expect(onChange).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(opener);
  });

  it("Escape prevents the default action", async () => {
    await mount();
    let event!: KeyboardEvent;
    await act(async () => { event = key(document, "Escape"); });
    expect(event.defaultPrevented).toBe(true);
  });

  it("other keys neither apply nor dismiss", async () => {
    await mount();
    await act(async () => { key(radio("de"), "a"); key(radio("de"), " "); });
    expect(onChange).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });
});

// @trace FR-14, NFR-19
describe("LanguageDialog pointer selection", () => {
  it("a pointer selection applies at once and closes, returning focus to the opener", async () => {
    await mount("de");
    await act(async () => { pointerClick(radio("en")); });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("en");
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(opener);
  });

  it("a pointer selection after keyboard interaction still applies at once (pointer resets keyboard mode)", async () => {
    await mount("de");
    await arrowTo(radio("de"), "ru");
    expect(onChange).not.toHaveBeenCalled();
    await act(async () => { pointerClick(radio("en")); });
    expect(onChange).toHaveBeenCalledWith("en");
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

// @trace FR-14, NFR-19
describe("LanguageDialog single dismissal path", () => {
  it("close button dismisses without applying and returns focus to the opener", async () => {
    await mount("de");
    await arrowTo(radio("de"), "ru");
    await act(async () => { pointerClick(closeButton()); });
    expect(onChange).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(opener);
  });

  it("a mousedown on the backdrop dismisses and prevents the browser focus move", async () => {
    await mount();
    const backdrop = dialog().parentElement as HTMLElement;
    const event = new MouseEvent("mousedown", { bubbles: true, cancelable: true });
    await act(async () => { backdrop.dispatchEvent(event); });
    expect(event.defaultPrevented).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(opener);
  });

  it("a mousedown inside the dialog panel does not dismiss", async () => {
    await mount();
    await act(async () => {
      dialog().dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
      container.querySelector("p")!.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
    });
    expect(onClose).not.toHaveBeenCalled();
  });

  it("dismisses only once even when several dismissals and a selection follow", async () => {
    await mount();
    await act(async () => {
      key(document, "Escape");
      key(document, "Escape");
      closeButton().click();
      key(radio("de"), "Enter");
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("re-focuses the opener on the next frame when something outside the dialog took focus during onClose", async () => {
    const thief = document.createElement("button");
    document.body.appendChild(thief);
    onClose.mockImplementation(() => thief.focus());
    await mount();
    await act(async () => { key(document, "Escape"); });
    await settle();
    // onClose moved focus to the thief after the synchronous opener.focus(); only the frame callback
    // can have brought it back.
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(opener);
    thief.remove();
  });

  it("does not steal focus back on the next frame when it moved into another dialog", async () => {
    const other = document.createElement("div");
    other.setAttribute("role", "dialog");
    const inside = document.createElement("button");
    other.appendChild(inside);
    document.body.appendChild(other);
    onClose.mockImplementation(() => inside.focus());
    await mount();
    await act(async () => { key(document, "Escape"); });
    await settle();
    expect(document.activeElement).toBe(inside);
    other.remove();
  });

  it("does not re-focus an opener that was removed from the document", async () => {
    const thief = document.createElement("button");
    document.body.appendChild(thief);
    onClose.mockImplementation(() => { opener.remove(); thief.focus(); });
    await mount();
    await act(async () => { key(document, "Escape"); });
    await settle();
    expect(document.activeElement).toBe(thief);
    thief.remove();
  });

  it("closes without throwing when no opener was recorded", async () => {
    const raf = vi.spyOn(window, "requestAnimationFrame");
    await mount("de", createRef<HTMLElement>());
    await act(async () => { key(document, "Escape"); });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(raf).not.toHaveBeenCalled();
  });

  it("stops listening for keys after unmount", async () => {
    await mount();
    await act(async () => { root.render(<></>); });
    key(document, "Escape");
    expect(onClose).not.toHaveBeenCalled();
  });
});

// @trace FR-14, NFR-19
describe("LanguageDialog focus trap wrap-around (KP-1)", () => {
  it("Tab from the last stop wraps to the first; Shift+Tab from the first wraps to the last", async () => {
    await mount("en");
    const stops = tabStops(dialog());
    expect(stops).toEqual([closeButton(), radio("en")]);
    radio("en").focus();
    let event!: KeyboardEvent;
    await act(async () => { event = key(radio("en"), "Tab"); });
    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(closeButton());
    await act(async () => { key(closeButton(), "Tab", { shiftKey: true }); });
    expect(document.activeElement).toBe(radio("en"));
  });

  it("Tab moves forward and Shift+Tab backward through the stops", async () => {
    await mount("de");
    closeButton().focus();
    await act(async () => { key(closeButton(), "Tab"); });
    expect(document.activeElement).toBe(radio("de"));
    await act(async () => { key(radio("de"), "Tab", { shiftKey: true }); });
    expect(document.activeElement).toBe(closeButton());
  });

  it("when focus is outside the dialog, Tab goes to the first stop and Shift+Tab to the last", async () => {
    await mount("ru");
    opener.focus();
    await act(async () => { key(opener, "Tab"); });
    expect(document.activeElement).toBe(closeButton());
    opener.focus();
    await act(async () => { key(opener, "Tab", { shiftKey: true }); });
    expect(document.activeElement).toBe(radio("ru"));
  });

  it("swallows Tab when the dialog has no tab stops", async () => {
    await mount();
    for (const el of dialog().querySelectorAll<HTMLElement>("button, input")) el.setAttribute("disabled", "");
    opener.focus();
    let event!: KeyboardEvent;
    await act(async () => { event = key(opener, "Tab"); });
    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(opener);
  });
});

// @trace FR-14, NFR-19
describe("tabStops (KP-1)", () => {
  let host: HTMLElement;
  beforeEach(() => {
    host = document.createElement("div");
    document.body.appendChild(host);
  });
  afterEach(() => host.remove());

  it("keeps visible, enabled, sequentially tabbable elements in document order", () => {
    host.innerHTML = `
      <a id="link" href="#x">a</a>
      <a id="nohref">no href</a>
      <button id="ok">b</button>
      <button id="dis" disabled>c</button>
      <button id="neg" tabindex="-1">d</button>
      <fieldset disabled><input id="infs" /></fieldset>
      <div inert><button id="inert">e</button></div>
      <button id="hidden" style="visibility:hidden">f</button>
      <button id="none" style="display:none">g</button>
      <div id="focusable" tabindex="0">h</div>
      <textarea id="ta"></textarea>
      <select id="sel"><option>1</option></select>`;
    expect(tabStops(host).map((el) => el.id)).toEqual(["link", "ok", "focusable", "ta", "sel"]);
  });

  it("drops elements without layout boxes", () => {
    host.innerHTML = `<button id="a">a</button><button id="b">b</button>`;
    const b = host.querySelector<HTMLElement>("#b")!;
    b.getClientRects = () => ({ length: 0, item: () => null, [Symbol.iterator]: [][Symbol.iterator] }) as unknown as DOMRectList;
    expect(tabStops(host).map((el) => el.id)).toEqual(["a"]);
  });

  it("treats a radio group as one stop: its checked option", () => {
    host.innerHTML = `
      <input type="radio" name="g" id="g1" />
      <input type="radio" name="g" id="g2" checked />
      <input type="radio" name="g" id="g3" />
      <button id="btn">b</button>`;
    expect(tabStops(host).map((el) => el.id)).toEqual(["g2", "btn"]);
  });

  it("uses the first option of a radio group with nothing checked", () => {
    host.innerHTML = `<input type="radio" name="g" id="g1" /><input type="radio" name="g" id="g2" />`;
    expect(tabStops(host).map((el) => el.id)).toEqual(["g1"]);
  });

  it("keeps separate groups separate and leaves unnamed radios and other inputs as their own stops", () => {
    host.innerHTML = `
      <input type="radio" name="a" id="a1" /><input type="radio" name="a" id="a2" checked />
      <input type="radio" name="b" id="b1" checked /><input type="radio" name="b" id="b2" />
      <input type="radio" id="u1" /><input type="radio" id="u2" />
      <input type="checkbox" id="cb" />`;
    expect(tabStops(host).map((el) => el.id)).toEqual(["a2", "b1", "u1", "u2", "cb"]);
  });
});
