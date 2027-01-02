import specTexts from "./spec-texts"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import path from "path"
import { defineConfig } from "vite"

/** 這一版的日期，寫在複製給 AI 的文字開頭 */
const DATE = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Taipei" })

export default defineConfig({
  // 相對路徑：GitHub Pages 掛在 /<倉庫名>/ 底下，倉庫改名也不用動這裡
  base: "./",
  // tailwindcss 只給從 Figma 匯出的場景用（src/pages/MysteryBox/components/Scene），其餘照舊寫 SCSS Modules
  plugins: [
    react(),
    tailwindcss(),
    specTexts({ site: "https://keeeevinnnnnn.github.io/lab/", date: DATE }),
  ],
  define: {
    "import.meta.env.VITE_SPEC_DATE": JSON.stringify(DATE),
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  server: {
    host: true,
    port: 10087,
  },
  build: {
    target: "es2022",
  },
  css: {
    modules: {
      localsConvention: "camelCase",
      generateScopedName: "[path][name]_[local]_[hash:base64:5]",
    },
    preprocessorOptions: {
      scss: {
        additionalData: `@use "@/styles/variables.scss" as *;`,
      },
    },
  },
})
