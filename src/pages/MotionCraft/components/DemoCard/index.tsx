import { getMotionCraftCardUrl } from "../../constants"
import {
  buildMotionCraftPrompt,
  MOTION_CRAFT_PROMPT_BODIES,
  MOTION_CRAFT_PROMPT_DEFAULT,
} from "../../prompts"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn, useTimeout } from "ahooks"
import clsx from "clsx"
import {
  createContext,
  memo,
  type ReactNode,
  useContext,
  useState,
} from "react"

type DemoCardMeta = {
  /** 網址上的名字 */
  name: string
  /** 編號 */
  no: string
  /** 分類名稱 */
  categoryLabel: string
}

/** 頁面給每張卡的編號與分類 */
export const DemoCardMetaContext = createContext<DemoCardMeta | null>(null)

type DemoCardProps = {
  /** 卡片標題 */
  title: string
  /** 一句判準 */
  desc: string
  /** 展示區上方工具列（重播鈕、tab 列） */
  toolbar?: ReactNode
  /** 目前看的版本，沒有分版本就不給 */
  variant?: string
  /** 目前版本的名稱 */
  variantLabel?: string
  /** 外層 module class，各 demo 自己的 BEM 掛在這下面 */
  className?: string
  children: ReactNode
}

type DemoColProps = {
  /** 欄位標籤 */
  label: string
  children: ReactNode
}

/** 展示欄：標籤 → 內容 */
const DemoCol = memo(({ label, children }: DemoColProps) => (
  <div className="demoCard-col">
    <span className="demoCard-colLabel">{label}</span>
    <div className="demoCard-colBody">{children}</div>
  </div>
))

/** demo 一列：左邊說明 → 右邊展示區（工具列 → 各欄） */
const DemoCardBase = memo(
  ({
    title,
    desc,
    toolbar,
    variant,
    variantLabel,
    className,
    children,
  }: DemoCardProps) => {
    /** 編號與分類 */
    const meta = useContext(DemoCardMetaContext)
    /** 剛複製過的是哪一個，空字串表示沒有 */
    const [copied, setCopied] = useState<"" | "link" | "prompt">("")

    // 複製後過一下恢復原本的字
    useTimeout(() => setCopied(""), copied ? 1600 : undefined)

    /** 這一版的網址 */
    const url = meta ? getMotionCraftCardUrl(meta.name, variant) : ""
    /** 這一版的效果描述 */
    const promptBody =
      MOTION_CRAFT_PROMPT_BODIES[meta?.name ?? ""]?.[
        variant ?? MOTION_CRAFT_PROMPT_DEFAULT
      ] ?? ""
    /** 給 PM 的提示詞 */
    const prompt = promptBody
      ? buildMotionCraftPrompt({ title, variantLabel, body: promptBody, url })
      : ""

    /** 點複製連結 → 把這一版的網址放進剪貼簿 */
    const handleCopyLink = useMemoizedFn(async () => {
      await navigator.clipboard.writeText(url)
      setCopied("link")
    })
    /** 點複製提示詞 → 把提示詞放進剪貼簿 */
    const handleCopyPrompt = useMemoizedFn(async () => {
      await navigator.clipboard.writeText(prompt)
      setCopied("prompt")
    })

    return (
      <section className={clsx(styles.demoCard, className)}>
        {/* 說明：大編號 → 標題 → 一句判準 → 分類 */}
        <header className="demoCard-head">
          {meta && <span className="demoCard-no">{meta.no}</span>}
          <h2 className="demoCard-title">{title}</h2>
          <p className="demoCard-desc">{desc}</p>
          {meta && (
            <span className="demoCard-category">{meta.categoryLabel}</span>
          )}
        </header>
        {/* 展示區：工具列 → 各欄 */}
        <div className="demoCard-stage">
          {toolbar && <div className="demoCard-toolbar">{toolbar}</div>}
          <div className="demoCard-grid">{children}</div>
        </div>
        {/* 旁欄：目前這一版 → 複製連結 → 提示詞 */}
        {meta && (
          <aside className="demoCard-side">
            <span className="demoCard-sideLabel">
              {variantLabel ? "目前這一版" : "分享這一件"}
            </span>
            {variantLabel && (
              <span className="demoCard-sideVariant">{variantLabel}</span>
            )}
            <MotionButton className="demoCard-copy" onClick={handleCopyLink}>
              {copied === "link" ? "已複製" : "複製連結"}
            </MotionButton>
            {prompt && (
              <>
                <span className="demoCard-sideLabel demoCard-sideLabel--gap">
                  寫進規格書的提示詞
                </span>
                <pre className="demoCard-prompt">{prompt}</pre>
                <MotionButton
                  className="demoCard-copy demoCard-copy--main"
                  onClick={handleCopyPrompt}
                >
                  {copied === "prompt" ? "已複製" : "複製提示詞"}
                </MotionButton>
              </>
            )}
          </aside>
        )}
      </section>
    )
  },
)

const DemoCard = Object.assign(DemoCardBase, { Col: DemoCol })

export default DemoCard
