import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    // The first import of a heavy library (sql-formatter, quicktype) can exceed 5s on a loaded machine.
    testTimeout: 20_000,
    coverage: {
      provider: "v8",
      // Only the pure logic modules are unit-tested; UI is covered by the Playwright suites.
      include: ["src/lib/**/*.ts"],
      exclude: ["src/lib/**/__tests__/**", "src/lib/tool-docs/**", "src/lib/i18n/**", "src/lib/**/*.strings.ts", "src/lib/empty-shim.ts"],
      reporter: ["text-summary", "lcov"],
      // A floor just under today's numbers: it stops coverage from sliding, raise it as tests are added.
      thresholds: { statements: 32, branches: 30, functions: 45, lines: 30 },
    },
  },
});
