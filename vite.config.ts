import react from "@vitejs/plugin-react"
import path from "path"
import { defineConfig } from "vite"

export default defineConfig({
  // 相對路徑：GitHub Pages 掛在 /<倉庫名>/ 底下，倉庫改名也不用動這裡
  base: "./",
  plugins: [react()],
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
