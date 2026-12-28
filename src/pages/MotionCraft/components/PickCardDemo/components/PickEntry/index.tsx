import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { memo } from "react"

type PickEntryProps = {
  /** 按 GO */
  onGo: () => void
  /** 按右上角關閉 */
  onClose: () => void
}

/** 入口窗：說明圖 → GO → 右上角關閉 */
const PickEntry = memo(({ onGo, onClose }: PickEntryProps) => (
  <div data-window="entry" className={styles.pickEntry}>
    <span className="pickEntry-goWrap">
      <MotionButton className="pickEntry-go" onClick={onGo} />
    </span>
    <span className="pickEntry-closeWrap">
      <MotionButton className="pickEntry-close" onClick={onClose} />
    </span>
  </div>
))

export default PickEntry
