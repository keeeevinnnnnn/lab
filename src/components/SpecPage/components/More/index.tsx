import { SPEC_MORE_BODY, SPEC_MORE_FOLD } from "../../animations"
import { findSpecMain } from "../../usePeekHost"
import styles from "./index.module.scss"
import Spotlight from "@/components/Spotlight"
import { useMemoizedFn } from "ahooks"
import { AnimatePresence, motion } from "framer-motion"
import { memo, useId, useRef, useState, type ReactNode } from "react"

type MoreProps = {
  /** 打開會看到什麼，例「全部列出來」 */
  label: string
  /** 裡面有多少，例「要改的 11 個字」 */
  count?: string
  /** 數量以外要補的一句 */
  extra?: string
  children: ReactNode
}

/**
 * 展開列：補充的內容平常收著，按了在下面打開。
 * 內容很長時標題列貼在畫面上緣，隨時可以收起
 */
const More = memo(({ label, count, extra, children }: MoreProps) => {
  /** 打開了 */
  const [isOpen, setIsOpen] = useState(false)
  /** 整塊 */
  const boxRef = useRef<HTMLDivElement>(null)
  /** 標題列 */
  const headRef = useRef<HTMLButtonElement>(null)
  /** 內容的 id，給標題列指過去 */
  const bodyId = useId()

  /** 點標題列 → 打開或收起；看到一半收起時，畫面留在這一塊 */
  const handleToggle = useMemoizedFn(() => {
    const box = boxRef.current
    const head = headRef.current
    if (isOpen && box && head) {
      const top =
        box.getBoundingClientRect().top +
        box.clientTop -
        head.getBoundingClientRect().top
      findSpecMain(box)?.scrollBy({ top, behavior: "instant" })
    }
    setIsOpen(!isOpen)
  })

  return (
    <div ref={boxRef} className={styles.more}>
      {/* 標題列：箭頭 → 名稱 → 數量 → 補充 → 收起 */}
      <button
        ref={headRef}
        type="button"
        className="more-head"
        aria-expanded={isOpen}
        aria-controls={bodyId}
        onClick={handleToggle}
      >
        <Spotlight />
        <span className="more-arrow" />
        <span className="more-label">{label}</span>
        {count && <span className="more-count">{count}</span>}
        {extra && <span className="more-extra">{extra}</span>}
        {isOpen && <span className="more-close">收起</span>}
      </button>

      {/* 內容 */}
      <div id={bodyId} className="more-body">
        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div className="more-fold" {...SPEC_MORE_FOLD}>
              <motion.div className="more-inner" {...SPEC_MORE_BODY}>
                {children}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
})

More.displayName = "More"

export default More
