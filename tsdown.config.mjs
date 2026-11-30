// Plain JavaScript so Node 20, which can't load a TypeScript config, builds too.
import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  platform: "node",
  target: "node20",
  outDir: "dist",
  dts: true,
  sourcemap: true,
  clean: true,
  // Fail the build on packaging mistakes customers would hit after install.
  publint: { level: "error", strict: true },
  attw: { profile: "node16", level: "error" },
});
