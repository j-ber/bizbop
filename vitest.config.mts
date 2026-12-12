import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Offline unit tests only. Sebastian owns everything under tests/.
// No passWithNoTests: an empty suite must fail loudly, not pass silently.
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
