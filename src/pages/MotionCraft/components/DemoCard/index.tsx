import styles from "./index.module.scss"
import clsx from "clsx"
import { createContext, memo, type ReactNode, useContext } from "react"

type DemoCardMeta = {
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
  ({ title, desc, toolbar, className, children }: DemoCardProps) => {
    /** 編號與分類 */
    const meta = useContext(DemoCardMetaContext)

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
      </section>
    )
  },
)

const DemoCard = Object.assign(DemoCardBase, { Col: DemoCol })

export default DemoCard
