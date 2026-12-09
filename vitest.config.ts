import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: {
    include: ['tests/platform/**/*.test.ts'],
    passWithNoTests: false,
    coverage: { provider: 'v8', include: ['scripts/lib/**/*.mjs', 'scripts/automation/github.mjs', 'scripts/release/github-input.mjs', 'scripts/release/confirmation.mjs'], reporter: ['text', 'json-summary', 'html'], thresholds: { lines: 85, branches: 85 } }
  }
});
