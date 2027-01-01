import { fileURLToPath } from "node:url";

import contentCollections from "@content-collections/vite";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, lazyPlugins } from "vite-plus";

// Both tasks rewrite the generated collections, and Tailwind scans the build
// output. The course files and config behind them are still tracked.
const taskInputs = [{ auto: true }, "!**/.content-collections/**", "!dist/**"];

export default defineConfig({
  plugins: lazyPlugins(() => [
    tailwindcss(),
    tanstackRouter({}),
    react(),
    contentCollections(),
  ]),
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("src", import.meta.url)),
    },
  },
  run: {
    tasks: {
      build: { cache: { input: taskInputs }, command: "vp build" },
      generate: "node scripts/generate-content-collections.ts",
      test: { cache: { input: taskInputs }, command: "vp test run" },
    },
  },
  server: {
    port: 3001,
  },
  test: {
    environment: "node",
  },
});
