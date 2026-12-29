import type { YesterdayPhase } from "../../../YesterdayClaimDemo/constants"
import { BANK_BTN_TAP } from "../../animations"
import { getBankLetters } from "../../constants"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import clsx from "clsx"
import { memo } from "react"

type BankWindowProps = {
  /** 補領多少 */
  amount: number
  /** 走到哪一步 */
  phase: YesterdayPhase
  /** 按 Claim */
  onClaim: () => void
  /** 按 View Bonus & Missions */
  onView: () => void
  /** 按右上角關閉 */
  onClose: () => void
}

/** 昨日獎金補領的窗：背景與金豬前後共用，只換標題、金額、帶子與按鈕的字 */
const BankWindow = memo(
  ({ amount, phase, onClaim, onView, onClose }: BankWindowProps) => {
    /** 金額一個字一格，每格由下到上：厚度 → 描邊 → 字面 */
    const letters = getBankLetters(amount).map((text, index) => (
      <span key={index} className="bankWindow-letter" data-text={text}>
        <span className="bankWindow-letterFace">{text}</span>
      </span>
    ))

    return (
      <div className={styles.bankWindow}>
        {/* 光束 & 兩側的大樓 & 兩側的椰子樹 */}
        <i className="bankWindow-art bankWindow-beam" />
        <i className="bankWindow-art bankWindow-cityRight" />
        <i className="bankWindow-art bankWindow-cityLeft" />
        <i className="bankWindow-art bankWindow-palmLeft" />
        <i className="bankWindow-art bankWindow-palmRight" />
        {/* 三位女生 */}
        <i className="bankWindow-art bankWindow-girls" />
        {/* 金豬後面：投進去的數字 & 懸著的金幣 */}
        <div
          className="bankWindow-art bankWindow-digits bankWindow-behind"
          aria-hidden
        >
          {letters}
        </div>
        <div className="bankWindow-art bankWindow-coin">
          <i className="bankWindow-coinFloat" />
        </div>
        {/* 兩側的金幣堆 & 任務清單 & 金豬 */}
        <i className="bankWindow-art bankWindow-coins" />
        <i className="bankWindow-art bankWindow-list" />
        <i className="bankWindow-art bankWindow-pig" />
        {/* 標題：Yesterday's Unclaimed Rewards → Today's Bonus & Missions */}
        <i className="bankWindow-art bankWindow-yesterdayTop" />
        <i className="bankWindow-art bankWindow-yesterdayMain" />
        <i className="bankWindow-art bankWindow-todayTop" />
        <i className="bankWindow-art bankWindow-todayMain" />
        {/* 三處星光 */}
        <i className="bankWindow-art bankWindow-starRing" />
        <i className="bankWindow-art bankWindow-starLeft" />
        <i className="bankWindow-art bankWindow-starRight" />
        {/* Your cash reward from yesterday is waiting */}
        <div
          className="bankWindow-art bankWindow-caption"
          data-text="Your cash reward from yesterday is waiting"
        >
          <span className="bankWindow-captionFace">
            Your cash reward from yesterday is waiting
          </span>
        </div>
        {/* 帶子：READY TO CLAIM → REWARD CLAIMED */}
        <i className="bankWindow-art bankWindow-ready" />
        <i className="bankWindow-art bankWindow-claimed" />
        {/* 金額 */}
        <div className="bankWindow-art bankWindow-digits bankWindow-amount">
          {letters}
        </div>
        {/* 按鈕：Claim → View Bonus & Missions */}
        <div className="bankWindow-art bankWindow-button">
          <MotionButton
            className={clsx(
              "bankWindow-btn",
              (phase === "idle" || phase === "claimed") &&
                "bankWindow-btn--breathe",
              phase === "claiming" && "bankWindow-btn--sent",
            )}
            whileTap={BANK_BTN_TAP}
            disabled={phase !== "idle" && phase !== "claimed"}
            onClick={phase === "claimed" ? onView : onClaim}
          >
            <span
              className="bankWindow-label bankWindow-claimLabel"
              aria-hidden={phase === "claimed"}
            >
              Claim
            </span>
            <span
              className="bankWindow-label bankWindow-viewLabel"
              aria-hidden={phase !== "claimed"}
            >
              View Bonus & Missions
            </span>
          </MotionButton>
        </div>
        {/* 右上角關閉 */}
        <span className="bankWindow-corner">
          <MotionButton
            className="bankWindow-close"
            disabled={phase === "closed"}
            onClick={onClose}
          />
        </span>
      </div>
    )
  },
)

export default BankWindow
