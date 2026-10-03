import { defineConfig } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 3100);

export default defineConfig({
  testDir: "./e2e",
  // Visual regression has its own config (playwright.visual.config.ts) because baselines are per-platform.
  testIgnore: "**/visual.spec.ts",
  timeout: 60_000,
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Locally: PW_CHANNEL=msedge (or chrome) reuses an installed browser. CI downloads Chromium.
    channel: process.env.PW_CHANNEL || undefined,
    viewport: { width: 1400, height: 900 },
    // Deliberately differ from the server (Node) timezone/locale so SSR-vs-browser hydration mismatches show up.
    timezoneId: "Pacific/Auckland",
    locale: "vi-VN",
  },
  // Serves the production build; run `npm run build` first (CI does).
  webServer: {
    command: `npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
