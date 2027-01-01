import ultraciteOxfmt from "ultracite/oxfmt";
import antiSlop from "ultracite/oxlint/anti-slop";
import ultraciteCore from "ultracite/oxlint/core";
import ultraciteReact from "ultracite/oxlint/react";
import ultraciteTanstack from "ultracite/oxlint/tanstack";
import ultraciteVitest from "ultracite/oxlint/vitest";
import { defineConfig } from "vite-plus";

const generatedFiles = ["**/.content-collections/**", "**/routeTree.gen.ts"];

export default defineConfig({
  fmt: {
    ...ultraciteOxfmt,
    ignorePatterns: [
      ...(ultraciteOxfmt.ignorePatterns ?? []),
      ...generatedFiles,
    ],
    jsdoc: true,
    sortTailwindcss: {
      functions: ["clsx", "cva", "tw", "twMerge", "cn", "twJoin", "tv"],
      stylesheet: "apps/web/src/index.css",
    },
  },
  lint: {
    env: ultraciteCore.env,
    extends: [
      ultraciteCore,
      ultraciteReact,
      ultraciteTanstack,
      ultraciteVitest,
      antiSlop,
    ],
    ignorePatterns: [
      ...(ultraciteCore.ignorePatterns ?? []),
      ...generatedFiles,
    ],
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    options: {
      typeAware: true,
      typeCheck: true,
    },
    rules: {
      "func-style": ["error", "declaration"],
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["./**", "../**"],
              message:
                "Use absolute imports with @/ prefix instead of relative imports",
            },
          ],
        },
      ],
      "no-use-before-define": ["error", { functions: false }],
      "vite-plus/prefer-vite-plus-imports": "error",
    },
  },
  staged: {
    "*": "vp check --fix",
  },
});
