# App icons

- `lid-app-icon.svg` / `app-icon-1024.png`: full-bleed, opaque, unrounded square (ink ground). iOS App Store and Play listing; the platforms apply their own mask. The motif sits inside the Android safe zone.
- `lid-app-icon-android-foreground.svg`: Android adaptive icon foreground (108-unit canvas, motif inside the 66-unit safe circle). Background layer: solid `#1B2A4A`. Use it in one colour for the monochrome themed layer.
- `apple-touch-icon.png`: 180 × 180, opaque, for iOS home screens (`app/apple-icon.png` in Next.js).
- `icon-192.png`, `icon-512.png`: PWA manifest icons, `purpose: "any"`, with the rounded tile and transparent corners.
- `icon-512-maskable.png`: PWA manifest, `purpose: "maskable"`, full-bleed.
