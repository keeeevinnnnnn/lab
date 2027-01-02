import {
  createServer,
  type Plugin,
  type ResolvedConfig,
  type ViteDevServer,
} from "vite"

type SpecTextsOptions = {
  /** 線上的網址，結尾帶斜線 */
  site: string
  /** 這一版的日期 */
  date: string
}

/** 規格書的純文字檔，給 AI 直接讀：打包時產生，本機開發時照網址現產 */
const specTexts = ({ site, date }: SpecTextsOptions): Plugin => {
  let config: ResolvedConfig

  /** 網址開頭是 host 的每一個檔 */
  const load = async (
    server: ViteDevServer,
    host: string,
  ): Promise<{ name: string; source: string }[]> => {
    const { getSpecTexts } = await server.ssrLoadModule("/src/specs.ts")
    return getSpecTexts(host, date)
  }

  return {
    name: "spec-texts",
    configResolved(resolved) {
      config = resolved
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const name = req.url?.split("?")[0]?.slice(1)
        if (!name?.startsWith("spec/")) return next()
        try {
          const files = await load(server, `http://${req.headers.host}/`)
          const file = files.find((it) => it.name === name)
          if (!file) return next()
          res.setHeader("Content-Type", "text/plain; charset=utf-8")
          res.end(file.source)
        } catch (error) {
          next(error)
        }
      })
    },
    async generateBundle() {
      const server = await createServer({
        configFile: false,
        root: config.root,
        resolve: { alias: config.resolve.alias },
        server: { middlewareMode: true, hmr: false },
        // 不預先打包套件：快取跟 pnpm dev 是同一份，蓋掉的話開著的頁面會變空白
        optimizeDeps: { noDiscovery: true },
        appType: "custom",
        logLevel: "error",
      })
      try {
        const files = await load(server, site)
        files.forEach(({ name, source }) =>
          this.emitFile({ type: "asset", fileName: name, source }),
        )
      } finally {
        await server.close()
      }
    },
  }
}

export default specTexts
