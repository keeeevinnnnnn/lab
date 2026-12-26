import { SPEC_BACK_ENTER, SPEC_RESET_HOVER } from "../../animations"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { AnimatePresence, motion } from "framer-motion"
import { memo } from "react"

type BackProps = {
  /** 從哪裡跳過來的，沒有跳過就是 null */
  from: string | null
  /** 回到跳之前的位置 */
  onBack: () => void
  /** 關掉返回條 */
  onClose: () => void
}

/** 返回條：點參照跳走之後才有，浮在規格內容頂端 */
const Back = memo(({ from, onBack, onClose }: BackProps) => (
  <div className={styles.specBack}>
    <AnimatePresence>
      {from !== null && (
        <motion.div key="bar" className="specBack-bar" {...SPEC_BACK_ENTER}>
          {/* 回到哪裡 */}
          <MotionButton
            className="specBack-go"
            whileHover={SPEC_RESET_HOVER}
            onClick={onBack}
          >
            <span className="specBack-arrow">←</span>
            回到剛才
          </MotionButton>
          <span className="specBack-from">你是從 {from} 跳過來的</span>

          {/* 關閉 */}
          <MotionButton
            className="specBack-close"
            aria-label="關閉"
            onClick={onClose}
          >
            ✕
          </MotionButton>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
))

Back.displayName = "Back"

export default Back
