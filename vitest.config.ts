import { defineConfig, configDefaults } from 'vitest/config'

// Tests live under src/ and scripts/. Claude Code keeps temporary git worktrees
// under .claude/, which would otherwise be picked up as duplicate test files.
export default defineConfig({
  test: {
    exclude: [...configDefaults.exclude, '.claude/**'],
  },
})
