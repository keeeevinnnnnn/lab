import { SPEC_SCREEN_FOLD } from "../../animations"
import styles from "./index.module.scss"
import { motion } from "framer-motion"
import { forwardRef, type ReactNode } from "react"

type FoldProps = {
  children: ReactNode
}

/**
 * 示意畫面裡會整塊出現或消失的區塊。
 * 用在每一頁的示意畫面：包在 AnimatePresence 裡並給 key
 */
const Fold = forwardRef<HTMLDivElement, FoldProps>(({ children }, ref) => (
  <motion.div ref={ref} className={styles.specFold} {...SPEC_SCREEN_FOLD}>
    {children}
  </motion.div>
))

Fold.displayName = "Fold"

export default Fold
