import styles from "./index.module.scss"
import { SPEC_SCREEN_CAPTION_SWAP } from "@/components/SpecPage/animations"
import { motion } from "framer-motion"
import { memo } from "react"

type NoteProps = {
  text: string
}

/** 示意畫面上方的說明：這一張是什麼 */
const Note = memo(({ text }: NoteProps) => (
  <div className={styles.note}>
    <motion.p key={text} className="note-text" {...SPEC_SCREEN_CAPTION_SWAP}>
      {text}
    </motion.p>
  </div>
))

export default Note
