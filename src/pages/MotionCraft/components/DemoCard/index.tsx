import styles from "./index.module.scss"
import clsx from "clsx"
import { memo, type ReactNode } from "react"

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

/** demo 卡內容：展示區（工具列 → 各欄）→ 標題 → 判準 */
const DemoCardBase = memo(
  ({ title, desc, toolbar, className, children }: DemoCardProps) => (
    <section className={clsx(styles.demoCard, className)}>
      {/* 展示區：工具列 → 各欄 */}
      <div className="demoCard-stage">
        {toolbar && <div className="demoCard-toolbar">{toolbar}</div>}
        <div className="demoCard-grid">{children}</div>
      </div>
      {/* 標題 & 判準 */}
      <div className="demoCard-info">
        <h2 className="demoCard-title">{title}</h2>
        <p className="demoCard-desc" title={desc}>
          {desc}
        </p>
      </div>
    </section>
  ),
)

const DemoCard = Object.assign(DemoCardBase, { Col: DemoCol })

export default DemoCard
