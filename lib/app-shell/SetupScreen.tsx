"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Button } from "./Button.tsx";
import { Icon } from "./Icon.tsx";
import { DEFAULT_LOCALE, LOCALE_STORAGE_KEY, readStoredLocale } from "./locale.ts";
import { getMessages, type Locale } from "./messages.ts";

function subscribeToStorage(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}
function readStorage(): string | null {
  try { return window.localStorage.getItem(LOCALE_STORAGE_KEY); } catch { return null; }
}

// A typed command must never gain an automatic hyphen ("content:in-gest"): render it as code
// with hyphenation off; it may still wrap at its spaces.
const COMMAND = /(npm run [\w:.-]+)/;
function withCommands(text: string) {
  return text.split(COMMAND).map((part, index) =>
    index % 2 === 1 ? <code key={index} className="hyphens-none">{part}</code> : part,
  );
}

export function SetupScreen() {
  // The server cannot see the learner's storage: the server HTML and the FIRST (hydration) client
  // render both use the server snapshot, i.e. the default locale (no hydration mismatch); React then
  // re-renders with the stored locale right after hydration.
  const stored = useSyncExternalStore(subscribeToStorage, readStorage, () => null);
  const locale: Locale = stored === null ? DEFAULT_LOCALE : readStoredLocale(stored);
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  const messages = getMessages(locale);
  return (
    <main id="main" className="min-h-screen bg-surface-page px-5 py-10 sm:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-2xl flex-col justify-center">
        <div className="mb-8 flex items-center gap-3 text-ink-900">
          <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-ink-900 text-white" aria-hidden="true">L</span>
          <span className="font-display text-heading-2">{messages.productName}</span>
        </div>
        <section className="rounded-xl border border-ink-300 bg-surface-card p-6 shadow-card sm:p-8" aria-labelledby="setup-title">
          <div className="flex gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-signal-100 text-signal-800" role="img" aria-label={messages.setup.warning}><Icon name="alert" /></span>
            <div>
              <h1 id="setup-title" className="font-display text-heading-1">{messages.setup.title}</h1>
              <p className="mt-3 max-w-prose text-body-lg text-text-secondary">{messages.setup.body}</p>
            </div>
          </div>
          <ol className="mt-7 grid gap-3" aria-label={messages.setup.title}>
            {messages.setup.steps.map((step, index) => <li key={step} className="flex items-start gap-3 text-body"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink-100 font-semibold text-ink-900">{index + 1}</span><span className="pt-1">{withCommands(step)}</span></li>)}
          </ol>
          <Button size="lg" className="mt-8" onClick={() => window.location.reload()}>{messages.setup.reload}</Button>
        </section>
      </div>
    </main>
  );
}
