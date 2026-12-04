import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Agent worktrees live in .claude/worktrees/ and hold whole copies of
    // this repository. Without this, `pnpm test` (and so `prepublishOnly`)
    // also runs their tests, on other branches and dependencies.
    exclude: [...configDefaults.exclude, ".claude/**"],
  },
});
