import type { SpecHint } from "../../types"
import styles from "./index.module.scss"
import clsx from "clsx"
import { memo } from "react"

type HintProps = {
  hint: SpecHint
}

/** 卡頭的操作提示：圖上的記號各是什麼意思 → 怎麼操作 */
const Hint = memo(({ hint }: HintProps) => (
  <div className={styles.hint}>
    {/* 記號：長得跟圖上一樣 */}
    {hint.marks.map(({ tone, label }) => (
      <span key={tone} className={clsx("hint-mark", `hint-mark--${tone}`)}>
        {label}
      </span>
    ))}
    {/* 游標 & 怎麼操作 */}
    <span className="hint-text">
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
        <path d="M3 2.5l4 10.5 1.7-4.3L13 7z" />
      </svg>
      {hint.text}
    </span>
  </div>
))

Hint.displayName = "Hint"

export default Hint
