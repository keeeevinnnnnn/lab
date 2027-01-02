import { DECK_SPOT } from "../../animations"
import type { SpecDeckSpot } from "../../types"
import Icon from "../Icon"
import styles from "./index.module.scss"
import { motion } from "framer-motion"
import { memo } from "react"

type SpotProps = {
  spot: SpecDeckSpot
  /** 圖上找不到這個字 */
  isMissing: boolean
  onClose: () => void
}

/** 找到的字：舊字 → 新字 → 在哪裡 */
const Spot = memo(({ spot, isMissing, onClose }: SpotProps) => {
  const { now, after, place } = spot

  return (
    <motion.div className={styles.deckSpot} role="status" {...DECK_SPOT}>
      {now && <s>{now}</s>}
      <b>{after.replace(/\n/g, " ／ ") || "拿掉"}</b>
      <span>
        {place}
        {isMissing && "，圖上沒畫"}
      </span>
      <button
        type="button"
        className="deckSpot-close"
        aria-label="關掉"
        onClick={onClose}
      >
        <Icon name="close" />
      </button>
    </motion.div>
  )
})

Spot.displayName = "Spot"

export default Spot
