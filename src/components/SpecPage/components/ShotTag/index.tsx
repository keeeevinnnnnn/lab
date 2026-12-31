import type { SpecShotTone } from "../../types"
import styles from "./index.module.scss"
import clsx from "clsx"
import { memo } from "react"

type ShotTagProps = {
  /** 哪一種，決定顏色 */
  tone: SpecShotTone
  /** 標籤上的字 */
  label: string
}

/**
 * 示意圖上方的標籤：這一張畫的是什麼。
 * 用在每一頁新舊對照、並排的示意畫面
 */
const ShotTag = memo(({ tone, label }: ShotTagProps) => (
  <span className={clsx(styles.shotTag, styles[tone])}>
    <span className="shotTag-text">{label}</span>
  </span>
))

ShotTag.displayName = "ShotTag"

export default ShotTag
