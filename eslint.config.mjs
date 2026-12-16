import eslintReactEslintPlugin from "@eslint-react/eslint-plugin"
import js from "@eslint/js"
import eslintPluginPrettierRecommended from "eslint-plugin-prettier/recommended"
import reactHooks from "eslint-plugin-react-hooks"
import reactRefresh from "eslint-plugin-react-refresh"
import { defineConfig, globalIgnores } from "eslint/config"
import globals from "globals"
import path from "node:path"
import { fileURLToPath } from "node:url"
import tseslint from "typescript-eslint"

const tsconfigRootDir = path.dirname(fileURLToPath(import.meta.url))

// 照抄 webview-pages 的 eslint.config.mjs，拿掉這裡用不到的：管 store 與接口的本地規則、各別檔案的豁免名單
export default defineConfig([
  {
    languageOptions: {
      globals: {
        ...globals.browser,
      },

      parserOptions: {
        project: ["./tsconfig.app.json", "./tsconfig.node.json"],
        tsconfigRootDir,
      },
    },

    extends: [
      js.configs.recommended,
      reactRefresh.configs.vite,
      reactHooks.configs.flat.recommended,
      tseslint.configs.recommended,
      eslintReactEslintPlugin.configs["recommended-typescript"],
    ],

    rules: {
      "react-hooks/exhaustive-deps": "off",

      "prettier/prettier": [
        "error",
        {
          endOfLine: "auto",
        },
      ],

      "max-lines": [
        "error",
        {
          max: 500,
          skipBlankLines: true,
          skipComments: true,
        },
      ],

      "@typescript-eslint/no-unsafe-call": "off",
      "@typescript-eslint/no-unsafe-assignment": "off",
      "@typescript-eslint/no-unsafe-member-access": "off",

      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "lodash-es",
              message: "使用lodash就行，不要用lodash-es",
            },
          ],
        },
      ],

      "@typescript-eslint/no-misused-promises": [
        "error",
        {
          checksVoidReturn: false,
        },
      ],

      "@typescript-eslint/no-floating-promises": "off",
      "@typescript-eslint/require-await": "off",
      "react-refresh/only-export-components": "off",
    },
  },
  globalIgnores([
    "**/**.cjs",
    "**/**.mjs",
    "**/**.config.js",
    "**/dist",
    "**/*.md",
    "**/*.html",
    "**/vite.config.ts",
    "public/**/*",
    "**/package.json",
    "**/tsconfig*.json",
  ]),
  {
    files: ["**/*.{ts,tsx}"],
    rules: {
      "@eslint-react/dom-no-dangerously-set-innerhtml": "off",
      "@eslint-react/dom-no-unsafe-iframe-sandbox": "off",
      "@eslint-react/set-state-in-effect": "off",
      "@eslint-react/no-array-index-key": "off",
      "@eslint-react/web-api-no-leaked-event-listener": "off",
      "@eslint-react/web-api-no-leaked-timeout": "off",
      "@eslint-react/dom-no-missing-button-type": "error",
      "@eslint-react/no-unstable-default-props": "error",
      "@eslint-react/dom-no-missing-iframe-sandbox": "off",
      "@eslint-react/no-nested-component-definitions": "off",
      "@eslint-react/web-api-no-leaked-interval": "off",

      "react-hooks/preserve-manual-memoization": "warn",
      "react-hooks/set-state-in-effect": "off",
      "@typescript-eslint/no-unused-expressions": "off",
      "@typescript-eslint/no-unused-vars": "off",
      "react-hooks/purity": "off",
      "@typescript-eslint/no-non-null-asserted-optional-chain": "off",
      "@typescript-eslint/no-explicit-any": "off",
    },
  },
  eslintPluginPrettierRecommended,
])
