import react from "@vitejs/plugin-react"
import fs from "fs"
import { Converter } from "opencc-js/cn2t"
import path from "path"
import subsetFont from "subset-font"
import { defineConfig, type Plugin } from "vite"
import { viteSingleFile } from "vite-plugin-singlefile"

/**
 * 把一份報表打包成單一個 HTML，雙擊就能開、可以直接傳檔。
 * 用法：pnpm build:report（預設 IgamingReport），換一份就 REPORT=資料夾名 pnpm build:report
 * 行業版：pnpm build:report:industry，產出在 dist-report/industry，報表自己讀 VITE_REPORT_EDITION 決定拿掉什麼
 *
 * 報表資料夾要有兩個檔：
 * - 一個 .html：頁面殼，檔名就是產出的檔名
 * - standalone.tsx：入口，只掛這份報表
 */
const REPORT_DIR = path.resolve(
  __dirname,
  "src/pages",
  process.env.REPORT ?? "IgamingReport",
)
/** 共用骨架，字也要算進去 */
const SHELL_DIR = path.resolve(__dirname, "src/components/ReportPage")
/** 中文字體的樣式檔，裡面把整套字切成一百多個小檔 */
const CJK_FONT_CSS = "@fontsource-variable/chiron-goround-tc/index.css"

/** 資料夾底下全部的程式與內容檔 */
const listSourceFiles = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return listSourceFiles(full)
    return /\.(tsx?|html)$/.test(entry.name) ? [full] : []
  })

/** 報表會顯示的字：原文加上轉成繁體後的字，只留英數以外的 */
const collectUsedChars = () => {
  const text = [REPORT_DIR, SHELL_DIR]
    .flatMap(listSourceFiles)
    .map((file) => fs.readFileSync(file, "utf8"))
    .join("")
  const all = text + Converter({ from: "cn", to: "tw" })(text)
  return new Set([...all].filter((char) => (char.codePointAt(0) ?? 0) > 0x7f))
}

/** 把 unicode-range 的寫法換成判斷函數 */
const parseUnicodeRange = (value: string) => {
  const ranges = value.split(",").map((token) => {
    const [from, to = from] = token.trim().replace(/^U\+/i, "").split("-")
    return [parseInt(from, 16), parseInt(to, 16)]
  })
  return (code: number) =>
    ranges.some(([from, to]) => code >= from && code <= to)
}

/**
 * 中文字體瘦身：整套字 16MB，不能整包塞進 HTML。
 * 讀到字體樣式檔時改寫內容：每個小檔只留報表用得到的字，直接內嵌；用不到的小檔整段拿掉
 */
const reportFontPlugin = (): Plugin => ({
  name: "report-font-subset",
  enforce: "pre",
  async load(id) {
    const file = id.split("?")[0]
    if (!file.endsWith(CJK_FONT_CSS)) return null

    const used = collectUsedChars()
    const css = fs.readFileSync(file, "utf8")
    const blocks = css.match(/@font-face\s*\{[^}]+\}/g) ?? []
    const kept = await Promise.all(
      blocks.map(async (block) => {
        const url = block.match(/url\(([^)]+)\)/)?.[1]
        const range = block.match(/unicode-range:\s*([^;]+);/)?.[1]
        if (!url || !range) return ""
        const inRange = parseUnicodeRange(range)
        const chars = [...used].filter((char) =>
          inRange(char.codePointAt(0) ?? 0),
        )
        if (!chars.length) return ""
        const font = fs.readFileSync(path.resolve(path.dirname(file), url))
        const subset = await subsetFont(font, chars.join(""), {
          targetFormat: "woff2",
        })
        return block.replace(
          /url\([^)]+\)/,
          `url(data:font/woff2;base64,${subset.toString("base64")})`,
        )
      }),
    )
    return kept.filter(Boolean).join("\n")
  },
})

export default defineConfig({
  root: REPORT_DIR,
  base: "./",
  plugins: [react(), reportFontPlugin(), viteSingleFile()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  build: {
    target: "es2022",
    outDir: path.resolve(
      __dirname,
      process.env.VITE_REPORT_EDITION
        ? `dist-report/${process.env.VITE_REPORT_EDITION}`
        : "dist-report",
    ),
    emptyOutDir: false,
    rollupOptions: {
      input: fs
        .readdirSync(REPORT_DIR)
        .filter((name) => name.endsWith(".html"))
        .map((name) => path.join(REPORT_DIR, name)),
    },
  },
  css: {
    modules: {
      localsConvention: "camelCase",
      generateScopedName: "[name]_[local]_[hash:base64:5]",
    },
    preprocessorOptions: {
      scss: {
        additionalData: `@use "@/styles/variables.scss" as *;`,
      },
    },
  },
})
