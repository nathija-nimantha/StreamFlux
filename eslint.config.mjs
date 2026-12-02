import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // API payloads from TMDB/AniList are loosely typed throughout the UI
      "@typescript-eslint/no-explicit-any": "warn",
    },
  },
  globalIgnores(["node_modules/**", ".next/**", ".next-*/**", "out/**", "build/**", "next-env.d.ts", ".playwright-mcp/**"]),
]);
