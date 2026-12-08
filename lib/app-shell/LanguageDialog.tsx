"use client";

// Language dialog S11c, built on the Klar Dialog and RadioList behaviour
// (design/klar/reference/bundle.js.txt; openspec/specs/app-shell/spec.md):
// - ONE dismissal path (close button, backdrop, Escape) that discards the draft and returns focus
//   to the element that actually opened the dialog (recorded by the caller per activation).
// - Focus trap fixed per KP-1: Tab / Shift+Tab cycle only through visible, enabled, sequentially
//   tabbable elements; a radio group is one tab stop (its checked option).
// - Keyboard draft: arrow keys move the checked option (native radio behaviour) without applying
//   it; Enter applies the draft; Escape discards it. A pointer (or programmatic) selection applies
//   at once.
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { getMessages, languageNames, LOCALES, type Locale } from "./messages.ts";

const CANDIDATES = 'a[href], button, input, select, textarea, [tabindex]';

/** Visible, enabled, sequentially tabbable elements of `root`; one stop per radio group (KP-1). */
export function tabStops(root: HTMLElement): HTMLElement[] {
  const all = Array.from(root.querySelectorAll<HTMLElement>(CANDIDATES)).filter((el) => {
    if (el.tabIndex < 0) return false;
    if (el.hasAttribute("disabled") || el.closest("fieldset[disabled]")) return false;
    if (el.closest("[inert]")) return false;
    if (typeof el.getClientRects === "function" && el.getClientRects().length === 0) return false;
    const style = window.getComputedStyle(el);
    return style.visibility !== "hidden" && style.display !== "none";
  });
  const seenGroups = new Set<string>();
  return all.filter((el) => {
    if (!(el instanceof HTMLInputElement) || el.type !== "radio" || !el.name) return true;
    if (seenGroups.has(el.name)) return false;
    const group = all.filter((x) => x instanceof HTMLInputElement && x.type === "radio" && x.name === el.name) as HTMLInputElement[];
    const stop = group.find((x) => x.checked) ?? group[0];
    if (stop !== el) return false;
    seenGroups.add(el.name);
    return true;
  });
}

export function LanguageDialog({ locale, onChange, onClose, opener }: { locale: Locale; onChange: (locale: Locale) => void; onClose: () => void; opener: RefObject<HTMLElement | null> }) {
  const dialogRef = useRef<HTMLElement>(null);
  const [draft, setDraft] = useState<Locale>(locale);
  // True while the latest interaction inside the dialog came from the keyboard: radio changes are
  // then a draft only. A pointer interaction (pointerdown) clears it so a click applies at once.
  const viaKeyboard = useRef(false);
  const finished = useRef(false);
  const messages = getMessages(locale);

  // The single dismissal path: close, then return focus to the opener (discarding any draft).
  const dismiss = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    const target = opener.current;
    target?.focus();
    onClose();
    if (target) {
      requestAnimationFrame(() => {
        if (target.isConnected && document.activeElement !== target && !document.activeElement?.closest('[role="dialog"]')) target.focus();
      });
    }
  }, [onClose, opener]);

  const commit = useCallback((next: Locale) => {
    if (finished.current) return;
    onChange(next);
    dismiss();
  }, [onChange, dismiss]);

  useEffect(() => {
    const checked = dialogRef.current?.querySelector<HTMLInputElement>('input[type="radio"]:checked');
    (checked ?? (dialogRef.current ? tabStops(dialogRef.current)[0] : undefined))?.focus();
    // Initial focus only (Klar Dialog): the checked option, else the first tab stop.
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      viaKeyboard.current = true;
      if (event.key === "Escape") {
        event.preventDefault();
        dismiss();
        return;
      }
      if (event.key === "Tab") {
        const root = dialogRef.current;
        if (!root) return;
        const stops = tabStops(root);
        event.preventDefault();
        if (!stops.length) return;
        const index = stops.indexOf(document.activeElement as HTMLElement);
        const next = index === -1
          ? (event.shiftKey ? stops[stops.length - 1] : stops[0])
          : stops[(index + (event.shiftKey ? -1 : 1) + stops.length) % stops.length];
        next.focus();
      }
    };
    const onPointerDown = () => { viaKeyboard.current = false; };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("mousedown", onPointerDown, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("mousedown", onPointerDown, true);
    };
  }, [dismiss]);

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-ink-900/40 p-4"
      onMouseDown={(event) => {
        if (event.target !== event.currentTarget) return;
        // Keep the browser from moving focus to <body> before focus returns to the opener.
        event.preventDefault();
        dismiss();
      }}
    >
      <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="language-title" className="w-full max-w-md rounded-xl bg-surface-card p-6 shadow-raised">
        <div className="flex items-start justify-between gap-4">
          <h2 id="language-title" className="font-display text-heading-2">{messages.languageDialog.title}</h2>
          <button type="button" aria-label={messages.languageDialog.close} onClick={dismiss} className="min-h-control-lg rounded-md px-5 text-label font-semibold text-label-wrap text-text-secondary hover:text-text-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-signal-500">×</button>
        </div>
        <p className="mt-2 text-body text-text-secondary">{messages.languageDialog.note}</p>
        <fieldset className="mt-5 grid gap-2">
          <legend className="sr-only">{messages.languageDialog.title}</legend>
          {LOCALES.map((value) => (
            <label key={value} className="flex min-h-control-lg cursor-pointer items-center gap-3 rounded-md border border-ink-400 px-4 has-[:checked]:border-ink-900 has-[:checked]:bg-ink-100">
              <input
                type="radio"
                name="app-language"
                value={value}
                checked={draft === value}
                onChange={() => setDraft(value)}
                onClick={() => { if (!viaKeyboard.current) commit(value); }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    commit(draft);
                  }
                }}
                className="size-5 accent-ink-900"
              />
              <span lang={value} className="text-body">{languageNames[value]}</span>
            </label>
          ))}
        </fieldset>
      </section>
    </div>
  );
}
