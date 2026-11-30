# Favicon

- `favicon.svg`: the 32-unit favicon drawing. No tick, thicker bars (5, 5, 6), so the mark stays legible at 16px. Use it as `app/icon.svg` in Next.js, and wherever the symbol renders between 16 and 23px.
- `favicon-16.png`, `favicon-32.png`, `favicon-48.png`: raster fallbacks. 16 and 32 use the favicon drawing; 48 uses the full symbol.
- `favicon.ico` (16, 32, 48) is in the engineering handoff package, because this store doesn't accept `.ico`.
