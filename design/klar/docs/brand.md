# Brand identity

The **Antwort** mark: three answer bars on an ink tile, the last one picked in signal yellow with a tick. It is the Klar answer option reduced to a sign: *you chose, and you got it right.* The identity uses only Klar's palette (`ink-900`, white, `signal-400`) and display face (Bricolage Grotesque 700).

The product name is **Leben in Deutschland**, always written exactly so. It is German like the test and is never translated, abbreviated or re-set in UI text. "LiD" is internal shorthand only.

## Elements

| Element | File | Use |
| --- | --- | --- |
| Symbol | `lid-symbol-colour.svg` | App header, splash, social avatar, anywhere the name is already visible |
| Horizontal logo | `lid-logo-horizontal-colour.svg` | Default lockup: website header, documents, store listings |
| Stacked logo | `lid-logo-stacked-colour.svg` | Square or centred layouts: splash, onboarding, posters |
| Wordmark | `lid-wordmark.svg` | Only where the symbol already appears nearby, or space is very wide and short |
| App icon | `lid-app-icon.svg`, `app-icon-1024.png` | iOS / App Store, Play Store listing |
| Android adaptive | `lid-app-icon-android-foreground.svg` + background `#1B2A4A` | Android launcher |
| Favicon | `favicon.svg`, `favicon.ico`, `favicon-16/32/48.png` | Browser tabs, bookmarks |
| Web app icons | `apple-touch-icon.png` (180), `icon-192.png`, `icon-512.png`, `icon-512-maskable.png` | Home-screen and PWA manifest |

The wordmark is Bricolage Grotesque 700 at optical size 96, converted to outlines. Never retype it in another font or weight.

## Colour variants

| Variant | Files | Background |
| --- | --- | --- |
| **Colour** (default) | `…-colour.svg` | `surface-page`, `surface-card`, white, light photos |
| **Reversed** | `…-reversed.svg` | `ink-900` / `surface-inverse` and other dark grounds. White tile, ink bars, yellow pick. |
| **One colour, ink** | `…-mono.svg` | One-colour print, embossing, yellow grounds, low-quality reproduction |
| **One colour, white** | `…-white.svg` | Dark photos, one-colour reverse print |

The colour symbol is an ink tile, so on ink it disappears. Always switch to the reversed variant on dark grounds. On `signal-400` yellow, use the ink one-colour variant: the yellow pick would vanish.

Colours are fixed: tile `#1B2A4A` (`ink-900`), bars `#FFFFFF`, pick `#F5C542` (`signal-400`), tick `#1B2A4A`. The tile meets 13.4:1 against `surface-page`, and the bars 14.2:1 and 8.8:1 against the tile.

## Construction

- **Grid:** 64 × 64 units. The tile corner radius is 16 (25%), matching `radius-lg` at 64px.
- **Bars:** left edge at 12. Heights 8, 8 and 13, widths 40, 28 and 40, ends fully rounded, tops at 13, 26 and 39 (5-unit gaps). The short middle bar gives the mark its rhythm. Never equalise the bars.
- **Tick:** a 2.6-unit stroke with round caps, inside the yellow bar, starting 6.5 units from its left end.
- **Lockups:**
  - Horizontal: symbol 64, gap 18, wordmark at 36 units with its cap height centred on the symbol.
  - Stacked: symbol at 96 units, centred, 20 units above two centred lines of 40.
- **Favicon** (below 24px): its own 32-unit drawing. It drops the tick and thickens the bars (5, 5, 6), so the three bars stay three bars at 16px.

## Clear space and minimum size

- **Clear space:** keep 16 units at 64 (a quarter of the symbol's height) free on all sides of the symbol and of every lockup. No text, edges or other marks inside it.
- **Symbol:**
  - 24px minimum.
  - From 16 to 23px, use `favicon.svg`.
  - Never smaller than 16px.
- **Horizontal logo:** 32px high minimum on screen (210px wide), 8mm high in print.
- **Stacked logo:** 96px high minimum.
- **Wordmark alone:** 120px wide minimum.

## Don'ts

- Don't recolour the bars or tile, or swap which bar is yellow.
- Don't add the German flag colours, the federal eagle, state coats of arms, or anything that resembles the BAMF or another authority. The app is independent and must never look official.
- Don't rotate, skew, outline, add shadows or gradients, or animate the bars apart.
- Don't place the colour version on ink, on yellow, or on busy photos without a solid ground.
- Don't rebuild the lockup with live text, change the gap, or put the symbol to the right of the wordmark (keep this order in RTL layouts too).
- Don't use the symbol as a bullet or decoration inside UI. It identifies the product, nothing else.
- Don't use the app icon (full-bleed square) as a logo on pages. Use the symbol, which has its own rounded tile.

## Accessibility

- A logo image carries the product name as its text alternative: `alt="Leben in Deutschland"`. As a home link, the name describes the destination in the app language: `aria-label="Leben in Deutschland – Startseite"` (de), `"… – Home"` (en), `"… – Главная"` (ru), `"… – Головна"` (uk).
- If the symbol sits next to the visible name, give it `alt=""` so the name isn't read twice.
- Logos are exempt from WCAG contrast minimums, but every variant still meets 3:1 against its intended ground.

## Implementation

**Next.js (App Router)** picks these up by file name:

```
app/icon.svg          ← favicon.svg
app/favicon.ico       ← favicon.ico (16, 32, 48)
app/apple-icon.png    ← apple-touch-icon.png (180, opaque)
public/icons/icon-192.png, icon-512.png, icon-512-maskable.png
public/brand/*.svg    ← lockups for headers and pages
```

Web manifest:

- `theme_color: "#1B2A4A"`, `background_color: "#FBF8F2"`
- icons 192 and 512 with `purpose: "any"`, and `icon-512-maskable.png` with `purpose: "maskable"`

Native:

- **iOS:** upload the 1024 PNG. It is full-bleed and opaque; the system applies the rounding, so don't pre-round it.
- **Android:** convert `lid-app-icon-android-foreground.svg` to a vector drawable, use `#1B2A4A` as the background layer, and use the foreground in a single colour as the monochrome (themed) layer.

`favicon.ico` isn't uploaded to this design system, because the store accepts no `.ico`. It is in the engineering handoff package with every other file.
