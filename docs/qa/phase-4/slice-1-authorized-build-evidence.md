# Slice 1 authorized build evidence

Run: 2026-12-03 (Europe/Berlin), authorized execution environment.

- `npx next build --webpack`: exit 0. Next.js 16.4.6 compiled successfully, TypeScript completed, 7 static pages generated.
- `CONTENT_DIR=content/fixture npm run build -- --webpack`: exit 0. Next.js 16.4.6 compiled successfully, TypeScript completed, 7 static pages generated.
- Default `npm run build` remains a Turbopack-specific environment failure: worker process port bind returns `Operation not permitted` while processing `app/globals.css.css`. No source assertion or implementation error was reported.

Webpack evidence validates the production build output for both the default and fixture content paths; it does not relabel the Turbopack environment failure as a product pass.
