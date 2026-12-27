import { keepComparePhrase } from "../../constants"
import type { CompareWay } from "../../types"
import WayTag from "../WayTag"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { type CSSProperties, memo } from "react"

type WayPanelProps = {
  /** 第幾種 */
  no: number
  /** 這一種做法 */
  way: CompareWay
  /** 要注意的地方 */
  warning?: string
  /** 停在中間某一刻，連結會帶那一刻 */
  isHeld: boolean
  /** 剛複製過的是哪一個 */
  copied: "" | "link" | "dev"
  /** 點複製連結 */
  onCopyLink: () => void
  /** 點複製時間 */
  onCopyDev: () => void
}

/** 選中的那一種：名稱 & 怎麼動 → 複製 → 挑的時候要知道的 */
const WayPanel = memo(
  ({
    no,
    way,
    warning,
    isHeld,
    copied,
    onCopyLink,
    onCopyDev,
  }: WayPanelProps) => {
    /** 複製連結那顆鈕的字 */
    const linkLabel = isHeld ? "複製這一刻的連結" : "複製這種的連結"

    return (
      <section className={styles.wayPanel}>
        <div className="wayPanel-top">
          <div className="wayPanel-info">
            <h2 className="wayPanel-title">
              <span>{no}</span>
              {way.label}
              <WayTag isSuggested={way.isSuggested} warning={warning} />
            </h2>
            <p className="wayPanel-desc">{keepComparePhrase(way.desc)}</p>
          </div>
          {/* 複製連結 & 複製時間 */}
          <div className="wayPanel-actions">
            <MotionButton className="wayPanel-copy" onClick={onCopyLink}>
              {copied === "link" ? "已複製" : linkLabel}
            </MotionButton>
            <MotionButton className="wayPanel-copy" onClick={onCopyDev}>
              {copied === "dev" ? "已複製" : "複製時間給開發"}
            </MotionButton>
          </div>
        </div>
        {/* 挑的時候要知道的 */}
        <dl
          className="wayPanel-points"
          style={{ "--point-count": way.points.length } as CSSProperties}
        >
          {way.points.map(({ label, text }) => (
            <div key={label}>
              <dt className="wayPanel-label">{label}</dt>
              <dd className="wayPanel-text">{keepComparePhrase(text)}</dd>
            </div>
          ))}
        </dl>
      </section>
    )
  },
)

export default WayPanel
