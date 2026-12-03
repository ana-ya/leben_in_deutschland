"use client";

import { useEffect, useRef } from "react";
import { Button } from "./Button.tsx";
import { getMessages, languageNames, LOCALES, type Locale } from "./messages.ts";

export function LanguageDialog({ locale, onChange, onClose, opener }: { locale: Locale; onChange: (locale: Locale) => void; onClose: () => void; opener: React.RefObject<HTMLButtonElement | null> }) {
  const first = useRef<HTMLInputElement>(null);
  const messages = getMessages(locale);
  useEffect(() => {
    first.current?.focus();
  }, []);
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        requestAnimationFrame(() => opener.current?.focus());
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose, opener]);
  const choose = (next: Locale) => {
    onChange(next);
    onClose();
    requestAnimationFrame(() => opener.current?.focus());
  };
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink-900/40 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="language-title" className="w-full max-w-md rounded-xl bg-surface-card p-6 shadow-raised">
        <div className="flex items-start justify-between gap-4">
          <h2 id="language-title" className="font-display text-heading-2">{messages.languageDialog.title}</h2>
          <Button variant="quiet" aria-label={messages.languageDialog.close} onClick={onClose}>×</Button>
        </div>
        <p className="mt-2 text-body text-text-secondary">{messages.languageDialog.note}</p>
        <fieldset className="mt-5 grid gap-2">
          <legend className="sr-only">{messages.languageDialog.title}</legend>
          {LOCALES.map((value, index) => (
            <label key={value} className="flex min-h-control-lg cursor-pointer items-center gap-3 rounded-md border border-ink-400 px-4 has-[:checked]:border-ink-900 has-[:checked]:bg-ink-100">
              <input ref={index === 0 ? first : undefined} type="radio" name="app-language" value={value} checked={locale === value} onChange={() => choose(value)} className="size-5 accent-ink-900" />
              <span lang={value} className="text-body">{languageNames[value]}</span>
            </label>
          ))}
        </fieldset>
      </section>
    </div>
  );
}
