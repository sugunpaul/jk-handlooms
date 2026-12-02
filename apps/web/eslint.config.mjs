import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // The storefront intentionally renders plain <img> elements to keep the original layout and
      // art direction (e.g. <picture> hero sources); static assets are still fingerprinted.
      "@next/next/no-img-element": "off",
      // Client-only state (localStorage, matchMedia, session checks) is read after hydration on
      // purpose to avoid server/client markup mismatches; keep these visible as warnings.
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/purity": "warn",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
