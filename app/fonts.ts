// app/fonts.ts — Klar typefaces via next/font (self-hosted at build time).
//
// Bricolage Grotesque and Atkinson Hyperlegible Next have no Cyrillic glyphs.
// Golos Text supplies Cyrillic (Russian, Ukrainian …) through per-glyph fallback:
// the theme stacks are  Bricolage → Golos  and  Atkinson → Golos.
// adjustFontFallback: false is REQUIRED on the two Latin faces: otherwise next/font
// inserts a metric-adjusted local Arial right after them, and Cyrillic would render
// in that Arial instead of Golos Text.
import { Bricolage_Grotesque, Atkinson_Hyperlegible_Next, Golos_Text } from 'next/font/google';

export const bricolage = Bricolage_Grotesque({
  subsets: ['latin', 'latin-ext'],
  weight: ['500', '600', '700'],
  variable: '--font-bricolage',
  display: 'swap',
  adjustFontFallback: false,
});

export const atkinson = Atkinson_Hyperlegible_Next({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-atkinson',
  display: 'swap',
  adjustFontFallback: false,
});

export const golos = Golos_Text({
  subsets: ['cyrillic', 'cyrillic-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-golos',
  display: 'swap',
});

export const fontVariables = `${bricolage.variable} ${atkinson.variable} ${golos.variable}`;

// app/[locale]/layout.tsx
// <html lang={locale} dir={getDir(locale)} className={fontVariables}>
//
// If your Next.js version does not list Atkinson_Hyperlegible_Next yet, load the OFL files
// with next/font/local using the same variable name.
