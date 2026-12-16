/** @type {import('stylelint').Config} */
export default {
  extends: ["stylelint-config-standard-scss", "stylelint-config-recess-order"],
  // 避免 stylelint-plus 将脚本文件按 CSS 语法解析导致 CssSyntaxError
  ignoreFiles: ["**/*.{js,jsx,ts,tsx,cjs,mjs}"],
  rules: {
    "selector-pseudo-class-no-unknown": [
      true,
      {
        ignorePseudoClasses: ["global"],
      },
    ],
    "no-descending-specificity": null,
    "selector-class-pattern": [
      "^[a-z][a-z0-9]*([-][a-z0-9]+)*$",
      {
        severity: "warning",
      },
    ],
    "custom-property-pattern": null,
  },
}
