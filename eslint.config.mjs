import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Node native type stripping runs these modules directly (design D1):
  // every type-only import must be `import type` so it is erased.
  {
    files: ["lib/content/**/*.ts", "scripts/content/**/*.ts"],
    rules: {
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "separate-type-imports" },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Design-system snapshot (vendored, not compiled; see docs/design-system.md).
    "design/**",
    // Git-ignored local content work (dataset, resolutions, throwaway scripts).
    "content/local/**",
    "content/generated/**",
  ]),
]);

export default eslintConfig;
