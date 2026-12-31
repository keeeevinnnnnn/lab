import { getPortalPaneTone } from "../../../../constants"
import styles from "./index.module.scss"
import { SPEC_SCREEN_CAPTION_SWAP } from "@/components/SpecPage/animations"
import ShotTag from "@/components/SpecPage/components/ShotTag"
import clsx from "clsx"
import { motion } from "framer-motion"
import type { ReactNode } from "react"
import { memo } from "react"

type PaneProps = {
  /** 這是改版後那一張 */
  isAfter: boolean
  /** 標籤上的字，沒寫就是現在、改版後 */
  label?: string
  /** 正在講的字，這個版本怎麼寫 */
  word?: string
  /** 整張是還沒定的做法 */
  isOpen?: boolean
  /** 標頭放在畫面左邊，矮的畫面用 */
  isRow?: boolean
  children: ReactNode
}

/** 一張示意畫面：是哪個版本、正在講的字 → 畫面 */
const Pane = memo(
  ({ isAfter, label, word, isOpen, isRow, children }: PaneProps) => (
    <section
      className={clsx(
        styles.pane,
        isAfter && styles["pane--after"],
        isOpen && styles["pane--open"],
        isRow && styles["pane--row"],
      )}
    >
      <div className={clsx("pane-head", isRow && "pane-head--row")}>
        {/* 現在或改版後 */}
        <ShotTag
          tone={getPortalPaneTone(isAfter, isOpen)}
          label={label ?? (isAfter ? "改版後" : "現在")}
        />

        {/* 正在講的字 */}
        {word && (
          <motion.span
            key={word}
            className="pane-word"
            title={word}
            {...SPEC_SCREEN_CAPTION_SWAP}
          >
            {word}
          </motion.span>
        )}
      </div>

      <div className="pane-body">{children}</div>
    </section>
  ),
)

export default Pane
