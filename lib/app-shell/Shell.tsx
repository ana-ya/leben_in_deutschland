"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import { Icon } from "./Icon.tsx";
import { navLabelWithBreaks } from "./hyphenation.ts";
import { LanguageDialog } from "./LanguageDialog.tsx";
import { DEFAULT_LOCALE, getDir, LOCALE_STORAGE_KEY, readStoredLocale } from "./locale.ts";
import { getMessages, type Locale } from "./messages.ts";

type Destination = "start" | "topics" | "progress" | "settings";
const destinations: { id: Destination; icon: "home" | "topics" | "progress" | "settings"; key: "start" | "topics" | "progress" | "settings" }[] = [
  { id: "start", icon: "home", key: "start" },
  { id: "topics", icon: "topics", key: "topics" },
  { id: "progress", icon: "progress", key: "progress" },
  { id: "settings", icon: "settings", key: "settings" },
];

export function Shell({ initialLocale = DEFAULT_LOCALE }: { initialLocale?: Locale }) {
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [active, setActive] = useState<Destination>("start");
  const [languageOpen, setLanguageOpen] = useState(false);
  // The element that opened the language dialog, recorded per activation (side-nav or top-bar
  // button), so every dismissal returns focus to the button that was actually used.
  const opener = useRef<HTMLElement | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  // Counts destination activations; focus moves to the h1 after each one, never on first load.
  const [navigations, setNavigations] = useState(0);
  const messages = getMessages(locale);

  useEffect(() => {
    let stored: string | null = null;
    try { stored = window.localStorage.getItem(LOCALE_STORAGE_KEY); } catch { /* keep default */ }
    setLocale(readStoredLocale(stored));
  }, []);
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = getDir(locale);
    try { window.localStorage.setItem(LOCALE_STORAGE_KEY, locale); } catch { /* storage is optional */ }
  }, [locale]);
  useEffect(() => {
    if (navigations > 0) heading.current?.focus();
  }, [navigations]);

  const openLanguage = (event: MouseEvent<HTMLButtonElement>) => {
    opener.current = event.currentTarget;
    setLanguageOpen(true);
  };
  const languageButton = (className: string, children: ReactNode) => (
    <button type="button" className={`min-h-control-lg rounded-md px-5 text-label font-semibold text-label-wrap focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-signal-500 ${className}`} aria-haspopup="dialog" aria-expanded={languageOpen} aria-label={messages.shell.languageButton} onClick={openLanguage}>{children}</button>
  );

  const nav = (compact = false) => (
    <nav aria-label={messages.navigation.label} data-testid={compact ? "tab-bar" : "side-nav"} className={compact ? "app-tab-bar fixed inset-x-0 bottom-0 z-20 min-h-16 grid-cols-4 border-t border-ink-300 bg-surface-card" : "app-side-nav min-h-screen w-64 shrink-0 flex-col border-e border-ink-300 bg-surface-card p-5"}>
      {!compact && <Link href="/" className="mb-8 flex min-h-control-lg items-center gap-3 rounded-md px-3 font-display text-heading-3 text-ink-900 focus-visible:outline-3 focus-visible:outline-signal-500"><span className="grid size-10 shrink-0 place-items-center rounded-md bg-ink-900 text-white" aria-hidden="true">L</span>{messages.productName}</Link>}
      <div className={compact ? "contents" : "grid gap-2"}>
        {destinations.map((destination) => {
          const label = messages.navigation[destination.key];
          // TabBar cells (Klar 1.2): 4 equal cells, centred 13/16 label that wraps (at the soft-hyphen syllable
          // breaks of hyphenation.ts) instead of overflowing or truncating. min-w-0 lets the cell and the label
          // shrink below the longest word; the 2 px block padding keeps two label lines inside 64 px.
          const cellClass = compact
            ? "min-w-0 flex-col gap-0 px-0.5 py-0.5"
            : "min-h-control-lg justify-start gap-2 px-3 text-label font-semibold text-label-wrap text-body";
          return <Link key={destination.id} href="/" aria-current={active === destination.id ? "page" : undefined} onClick={(event) => { event.preventDefault(); setActive(destination.id); setNavigations((n) => n + 1); }} className={`group flex items-center justify-center rounded-md transition-colors focus-visible:outline-3 focus-visible:outline-signal-500 ${cellClass} ${active === destination.id ? "bg-ink-900 text-white" : "text-text-secondary hover:bg-ink-100 hover:text-text-primary"}`}><Icon name={destination.icon} />{compact ? <span lang={locale} className="block w-full min-w-0 text-center text-overline tracking-normal hyphens-manual wrap-break-word">{navLabelWithBreaks(locale, label)}</span> : <span>{label}</span>}</Link>;
        })}
      </div>
      {!compact && languageButton("border border-ink-400 bg-surface-card text-text-primary hover:bg-surface-page mt-auto w-full", <span className="flex items-center justify-center gap-2"><Icon name="language" />{locale.toUpperCase()}</span>)}
    </nav>
  );

  return (
    <div className="min-h-screen bg-surface-page">
      <a href="#page-title" onClick={(event) => { event.preventDefault(); heading.current?.focus(); }} className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-ink-900 focus:px-4 focus:py-3 focus:text-white">{messages.shell.skip}</a>
      <div className="flex min-h-screen">
        {nav(false)}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="app-top-bar sticky top-0 z-10 min-h-16 items-center justify-between border-b border-ink-300 bg-surface-page/95 px-5 backdrop-blur">
            <Link href="/" className="flex items-center gap-2 font-display text-heading-3 text-ink-900"><span className="grid size-9 shrink-0 place-items-center rounded-md bg-ink-900 text-white" aria-hidden="true">L</span>{messages.productName}</Link>
            {languageButton("text-text-secondary hover:text-text-primary", locale.toUpperCase())}
          </header>
          <main id="main" className="mx-auto w-full max-w-page-max flex-1 px-5 py-10 pb-24 sm:px-8 lg:px-12 lg:pb-10">
            <p className="text-overline text-text-secondary">{messages.contentLanguage}</p>
            <h1 id="page-title" ref={heading} tabIndex={-1} className="mt-2 font-display text-heading-1 text-text-primary">{messages.navigation[destinationKey(active)]}</h1>
            <section className="mt-8 max-w-3xl rounded-xl border border-ink-300 bg-surface-card p-6 shadow-card sm:p-8" aria-live="polite">
              <h2 className="font-display text-heading-2">{messages.navigation[destinationKey(active)]}</h2>
              <p className="mt-3 max-w-prose text-body-lg text-text-secondary">{messages.shell.placeholder}</p>
            </section>
          </main>
          {nav(true)}
        </div>
      </div>
      {languageOpen && <LanguageDialog locale={locale} onChange={setLocale} onClose={() => setLanguageOpen(false)} opener={opener} />}
    </div>
  );
}

function destinationKey(destination: Destination): "start" | "topics" | "progress" | "settings" {
  return destination;
}
