import type { PortalColumnState } from "../../../../shotTypes"
import styles from "./index.module.scss"
import { SPEC_SCREEN_CAPTION_SWAP } from "@/components/SpecPage/animations"
import { motion } from "framer-motion"
import { memo } from "react"

type NoteProps = {
  text: string
  /** 表格每一欄的狀態，沒有表格就不畫小條 */
  columns?: PortalColumnState[]
  /** 改了幾欄或幾處 */
  count?: number
}

/** 示意畫面上方的說明：這一張是什麼 → 改在哪幾欄 → 改了多少 */
const Note = memo(({ text, columns, count = 0 }: NoteProps) => (
  <div className={styles.note}>
    <motion.p key={text} className="note-text" {...SPEC_SCREEN_CAPTION_SWAP}>
      {text}
    </motion.p>

    {/* 欄位小條：一欄一格 */}
    {!!columns?.length && (
      <span className="note-strip" aria-hidden>
        {columns.map((state, i) => (
          <i key={i} className={`note-column note-column--${state}`} />
        ))}
      </span>
    )}

    {!!count && (
      <span className="note-count">
        改 {count} {columns?.length ? "欄" : "處"}
      </span>
    )}
    {!!columns?.length && (
      <span className="note-total">共 {columns.length} 欄</span>
    )}
  </div>
))

export default Note
