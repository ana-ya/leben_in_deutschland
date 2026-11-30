# Next.js and Tailwind

How to bring Klar into a Next.js (App Router) + React + Tailwind CSS 4 codebase. The ready files are in the **Exports** asset group. Copy them into one folder, e.g. `src/klar/`. They are type-checked with TypeScript 5 against React 19 and Next.js 15.5, and every Tailwind class in them resolves against the generated theme.

## 1. Fonts and language attributes

Copy `fonts.ts` to `app/fonts.ts`. It loads Bricolage Grotesque, Atkinson Hyperlegible Next and Golos Text (Cyrillic only).

```tsx
// app/[locale]/layout.tsx  (Server Component)
import '../globals.css';
import { fontVariables } from '../fonts';
import { KlarProvider, getDir } from '@/klar';

export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <html lang={locale} dir={getDir(locale)} className={fontVariables}>
      <body className="bg-surface-page text-text-primary font-body text-body antialiased">
        <KlarProvider locale={locale} contentLang="de">{children}</KlarProvider>
      </body>
    </html>
  );
}
```

`KlarProvider` is a client component, but it receives only strings, so nothing unserializable crosses the boundary. Its children can still be Server Components.

## 2. Theme

```css
/* app/globals.css */
@import "tailwindcss";
@import "./klar-theme.css";
```

The theme resets Tailwind's default colours, radii and shadows, so only Klar tokens exist. Spacing keeps the 4px multiplier, so `p-4` equals `space-4`. Use logical utilities (`ps-*`, `pe-*`, `ms-*`, `me-*`, `text-start`, `border-e-*`) instead of left/right, so layouts mirror in RTL.

Wrapping: the theme gives headings, paragraphs and labels limited hyphenation by default, and keeps buttons unhyphenated. On other elements, use `text-running` for questions, answers and explanations, and `text-label-wrap` for buttons, chips, badges and result tags (see *Localization › Wrapping and hyphenation*). Always set `lang`: hyphenation follows it.

| Token | Utility examples |
| --- | --- |
| colours | `bg-surface-card`, `text-text-secondary`, `border-ink-400`, `bg-success-100 text-success-800`, `bg-cat-politik-100` |
| type styles | `text-question`, `text-body-lg`, `text-label`, `text-caption`, `text-heading-1 font-display` |
| families | `font-display`, `font-body` (each with the Golos Text Cyrillic fallback) |
| wrapping | `text-running`, `text-label-wrap` |
| radius | `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-xl`, `rounded-pill` |
| shadow | `shadow-card`, `shadow-raised`, `shadow-lift`, `shadow-lift-accent` |
| sizes | `min-h-control-md`, `min-h-control-lg`, `size-target-min`, `max-w-content-max` |

## 3. Client boundaries

Each component has one of three boundaries, the same in the bundle (`components/index.d.ts`) and in the port:

| Boundary | Components | Rule |
| --- | --- | --- |
| **server-safe** | Badge, Card (static/`href`), Feedback, Icon, ProgressBar, ProgressRing, StreakCounter, Achievement | No hooks or context. Strings come in as props: `labels={resolveMessages(locale)}`. |
| **shared** | Button, IconButton, Chip | No hooks, no `'use client'`. They render on the server, and join the client bundle only when a client parent passes handlers. They have no built-in text. |
| **client** | KlarProvider, useKlar, TextField, AnswerGroup, AnswerOption, QuestionCard | The file starts with `'use client'`. They read KlarProvider and accept a `labels` override. |

Rules that keep this working:

- Don't pass `KlarMessages` objects (they contain functions) from a Server Component into a client component. Pass `locale`, or string-only overrides.
- Don't pass event handlers from a Server Component. Wrap the interactive part in a small client component.
- The barrel `index.ts` is safe to import anywhere: client files carry their own directive.

Ported so far: `messages.ts`, `KlarProvider.tsx`, `Button.tsx` (shared), `AnswerGroup.tsx` (client, AnswerGroup + AnswerOption), `ProgressBar.tsx` (server-safe), `cn.ts`, `index.ts`. Port the rest from `components/bundle.js` the same way: same props as `index.d.ts`, semantic utilities only, accessibility attributes built in. Use `lucide-react` for icons: `Check`, `X`, `Volume2`, `Languages`, `Bookmark`, `Flame`, `Info`, `TriangleAlert`, `ArrowRight` (add `icon-directional`), `Search`, `Trophy`, `Lock`, `Star`, `MapPin`, `Landmark`, `BookOpen`, `Users`, `Target`, `RefreshCw`, `Clock`, `Globe`.

## 4. Token synchronisation

`tokens.json` in this design system is the **only** place a token value is defined. Every other token file is generated from it and must not be edited by hand.

```
tokens.json  (canonical, edited here on the design system page)
   │  node build-tokens.mjs tokens.json --out src/klar
   ├── tokens.css        plain CSS variables + type classes (design-system previews, any non-Tailwind surface)
   ├── klar-theme.css    Tailwind CSS 4 @theme (the Next.js app)
   └── klar-tokens.json  flat JSON (scripts, charts, email, native)
```

- `build-tokens.mjs` (in Exports) needs no dependencies and runs on Node 18+. Each output's header records the sha256 of the `tokens.json` it came from, so you can always tell which version a file reflects.
- Name mapping is mechanical: token `ink-900` → CSS `--ink-900` → Tailwind `--color-ink-900` → utility `bg-ink-900` → JSON `color["ink-900"]`. Type style `question` → class `.question` / utility `text-question`. Size `control-lg` → `min-h-control-lg`.
- Commit a copy of `tokens.json` next to the generated files, and run `node build-tokens.mjs tokens.json --out src/klar --check` in CI. It exits 1 if any generated file is missing or differs.
- To change a token, edit it in the design system, download `tokens.json` (Files on the page), rerun the script, and commit all four files together.
- Not covered by the script: `components/bundle.css` and the TSX ports refer to tokens by name. Renaming or removing a token is a breaking change; search for `--<name>` and `-<name>` utilities before you do it. Adding tokens and changing values are safe.

## 5. Assets

The brand files are in the Logos, App icons and Favicon asset groups. *Brand identity* › Implementation maps them to Next.js:

- `favicon.svg` → `app/icon.svg`
- `favicon.ico` → `app/favicon.ico`
- `apple-touch-icon.png` → `app/apple-icon.png`
- `icon-192/512` and `icon-512-maskable` → the web manifest
- Theme colour `#1B2A4A`, manifest background `#FBF8F2`
