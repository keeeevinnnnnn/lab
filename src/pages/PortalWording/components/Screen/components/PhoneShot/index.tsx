import type { PortalPhoneShot } from "../../../../shotTypes"
import Icon from "../Icon"
import Word from "../Word"
import styles from "./index.module.scss"
import clsx from "clsx"
import { memo } from "react"

type PhoneShotProps = {
  shot: PortalPhoneShot
}

/** 手機版的明細面板：標題 → 每一欄 → 按鈕 */
const PhoneShot = memo(({ shot }: PhoneShotProps) => (
  <div className={styles.phoneShot}>
    <div className="phoneShot-panel">
      <div className="phoneShot-title">
        <Word cell={shot.title} />
        <Icon name="close" className="phoneShot-close" />
      </div>

      {shot.rows.map((row, i) => (
        <div key={i} className="phoneShot-row">
          <Word cell={row.name} />
          <b className={clsx(row.tone && `phoneShot-value--${row.tone}`)}>
            {row.value}
          </b>
        </div>
      ))}

      <div className="phoneShot-buttons">
        {shot.buttons.map((button, i) => (
          <span key={i} className={`phoneShot-button--${button.tone}`}>
            <Word cell={button.name} />
          </span>
        ))}
      </div>
    </div>
  </div>
))

export default PhoneShot
