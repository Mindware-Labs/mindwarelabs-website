import { defineConfig, globalIgnores } from "eslint/config";
import astro from "eslint-plugin-astro";
import ts from "typescript-eslint";

export default defineConfig([
  globalIgnores([".claude/**", ".playwright-mcp/**", ".next/**", "dist/**", ".astro/**", "audit/**"]),
  ...ts.configs.recommended,
  ...astro.configs.recommended,
  ...astro.configs["jsx-a11y-recommended"] ?? [],
]);
