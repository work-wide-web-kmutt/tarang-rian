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
      // Contributors add courses on github.com, where they cannot run a formatter.
      "apps/web/src/course/*/**/*.md",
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
      reportUnusedDisableDirectives: "error",
      typeAware: true,
      typeCheck: true,
    },
    overrides: [
      {
        // These modules narrow values the app does not control: persisted
        // storage, imported files, and refs or form values of any shape.
        files: [
          "apps/web/src/components/schedule/export/import-dialog.tsx",
          "apps/web/src/components/schedule/settings/time-range-selector.tsx",
          "apps/web/src/components/visually-hidden-input.tsx",
          "apps/web/src/constants/times.ts",
          "apps/web/src/lib/compose-refs.ts",
          "apps/web/src/stores/**",
        ],
        rules: {
          "anti-slop/no-runtime-typeof": "off",
          "anti-slop/no-unknown-parameters": "off",
        },
      },
    ],
    rules: {
      "func-style": ["error", "declaration"],
      // UI primitives use group roles and forward clicks to their input.
      "jsx-a11y/no-noninteractive-element-interactions": "off",
      "jsx-a11y/prefer-tag-over-role": "off",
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
      // TanStack Form passes its render function through the children prop.
      "react/no-children-prop": "off",
      "vite-plus/prefer-vite-plus-imports": "error",
    },
  },
  staged: {
    "*": "vp check --fix",
  },
});
