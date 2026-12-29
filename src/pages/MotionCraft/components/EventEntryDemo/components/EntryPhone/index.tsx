import ClaimPage from "../../../ClaimBankDemo/components/ClaimPage"
import {
  ENTRY_EVENT_AMOUNT,
  ENTRY_EVENT_CARDS,
  type EntryPhase,
} from "../../constants"
import EntryWindow from "../EntryWindow"
import type { EntryWay } from "../EntryWindow/plans"
import styles from "./index.module.scss"
import clsx from "clsx"
import { noop, range } from "lodash"
import { type CSSProperties, forwardRef, memo } from "react"

type EntryPhoneProps = {
  /** 走到哪一步 */
  phase: EntryPhase
  /** 播放速度 */
  rate: number
  /** 窗開始離開 */
  onLeave: (way: EntryWay) => void
  /** 窗整個離開畫面 */
  onClosed: (way: EntryWay) => void
}

/** 手機畫面：首頁或活動頁 → 壓暗 → 活動入口的窗 */
const EntryPhone = memo(
  forwardRef<HTMLDivElement, EntryPhoneProps>(
    ({ phase, rate, onLeave, onClosed }, ref) => (
      <div
        ref={ref}
        data-morph="card"
        className={clsx(
          styles.entryPhone,
          (phase === "open" || phase === "viewing") &&
            styles["entryPhone--dark"],
          phase === "event" && styles["entryPhone--event"],
        )}
        style={{ "--rate": rate } as CSSProperties}
      >
        {/* 首頁 */}
        <div className="entryPhone-home">
          <i className="entryPhone-bar" />
          <i className="entryPhone-banner" />
          {range(9).map((index) => (
            <i key={index} className="entryPhone-tile" />
          ))}
        </div>
        {/* 活動頁：按了 VIEW EVENT 才看得到 */}
        <div className="entryPhone-event">
          <ClaimPage
            cards={ENTRY_EVENT_CARDS}
            amount={ENTRY_EVENT_AMOUNT}
            isIdle={false}
            isClaimed={false}
            onClaim={noop}
          />
        </div>
        {/* 壓暗 */}
        <i className="entryPhone-mask" />
        {/* 活動入口的窗 */}
        <div className="entryPhone-dialog">
          <EntryWindow
            isOpen={phase !== "closed" && phase !== "event"}
            rate={rate}
            onLeave={onLeave}
            onClosed={onClosed}
          />
        </div>
      </div>
    ),
  ),
)

export default EntryPhone
