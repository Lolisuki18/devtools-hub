import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

// Visual regression only. Baselines live in e2e/visual.spec.ts-snapshots/ and are named per platform
// (…-win32.png locally, …-linux.png in CI), so this runs separately from the functional suites.
export default defineConfig({
  ...base,
  testIgnore: undefined,
  testMatch: "**/visual.spec.ts",
});
