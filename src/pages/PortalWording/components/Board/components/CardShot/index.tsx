import type { PortalCardShot } from "../../../../shotTypes"
import Cell from "../Cell"
import styles from "./index.module.scss"
import { memo } from "react"

type CardShotProps = {
  shot: PortalCardShot
}

/** 個人中心的卡片 */
const CardShot = memo(({ shot }: CardShotProps) => {
  return (
    <div className={styles.cardShot}>
      {shot.cards.map(({ name, value }, i) => (
        <div key={i} className="cardShot-card">
          <span>
            <Cell cell={name} />
          </span>
          <b>{value}</b>
        </div>
      ))}
    </div>
  )
})

CardShot.displayName = "CardShot"

export default CardShot
