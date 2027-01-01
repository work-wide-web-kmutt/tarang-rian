import { fileURLToPath } from "node:url";

import contentCollections from "@content-collections/vite";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, lazyPlugins } from "vite-plus";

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
      build: "vp build",
      generate: "node scripts/generate-content-collections.ts",
      test: "vp test run",
    },
  },
  server: {
    port: 3001,
  },
  test: {
    environment: "node",
  },
});
