import { YESTERDAY_BTN_TAP } from "../../animations"
import type { YesterdayPhase } from "../../constants"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { formatThousand } from "@/utils/tool"
import clsx from "clsx"
import { memo } from "react"

type YesterdayWindowProps = {
  /** 補領多少 */
  amount: number
  /** 走到哪一步 */
  phase: YesterdayPhase
  /** 按 CLAIM */
  onClaim: () => void
  /** 按 VIEW BONUS & MISSIONS */
  onView: () => void
  /** 按右上角關閉 */
  onClose: () => void
}

/** 昨日獎金補領的窗：領取前與領取後疊在同一個框裡 */
const YesterdayWindow = memo(
  ({ amount, phase, onClaim, onView, onClose }: YesterdayWindowProps) => (
    <div className={styles.yesterdayWindow}>
      {/* 底圖：昨天的標題 → 今天的標題 */}
      <i className="yesterdayWindow-layer yesterdayWindow-back" />
      <i className="yesterdayWindow-layer yesterdayWindow-today" />
      {/* 光：名牌後面 & 金豬後面 */}
      <i className="yesterdayWindow-layer yesterdayWindow-glow" />
      <i className="yesterdayWindow-layer yesterdayWindow-bigGlow" />
      {/* 名牌 & 名牌上的小字 */}
      <div className="yesterdayWindow-layer yesterdayWindow-nameplate">
        <i className="yesterdayWindow-layer yesterdayWindow-caption" />
      </div>
      {/* 領取前的蝙蝠 */}
      <div className="yesterdayWindow-layer yesterdayWindow-bat yesterdayWindow-bat--left">
        <i className="yesterdayWindow-layer yesterdayWindow-batFloat" />
      </div>
      <div className="yesterdayWindow-layer yesterdayWindow-bat yesterdayWindow-bat--right">
        <i className="yesterdayWindow-layer yesterdayWindow-batFloat" />
      </div>
      {/* 金額：一個字一格，₱ 排第一個 */}
      <div className="yesterdayWindow-layer yesterdayWindow-amount">
        <span className="yesterdayWindow-amountText">
          {["₱", ...formatThousand(amount, 0)].map((text, index) => (
            <span
              key={index}
              className={clsx(
                "yesterdayWindow-letter",
                !index && "yesterdayWindow-letter--peso",
              )}
            >
              {text}
            </span>
          ))}
        </span>
      </div>
      {/* 任務剪貼板 & 刮刮卡 */}
      <i className="yesterdayWindow-layer yesterdayWindow-missions" />
      <i className="yesterdayWindow-layer yesterdayWindow-tickets" />
      {/* 硬幣 → 金豬，硬幣在後面才投得進去 */}
      <div className="yesterdayWindow-layer yesterdayWindow-coin">
        <i className="yesterdayWindow-layer yesterdayWindow-face" />
        <i className="yesterdayWindow-layer yesterdayWindow-face yesterdayWindow-face--back" />
      </div>
      <i className="yesterdayWindow-layer yesterdayWindow-pig" />
      {/* 領取後的蝙蝠 */}
      <div className="yesterdayWindow-layer yesterdayWindow-bat yesterdayWindow-bat--claimed">
        <i className="yesterdayWindow-layer yesterdayWindow-batFloat" />
      </div>
      {/* 緞帶：READY TO CLAIM → REWARD CLAIMED */}
      <i className="yesterdayWindow-layer yesterdayWindow-ready" />
      <i className="yesterdayWindow-layer yesterdayWindow-claimed" />
      {/* CLAIM */}
      <div className="yesterdayWindow-layer yesterdayWindow-claim">
        <span className="yesterdayWindow-claimSpot">
          <MotionButton
            className={clsx(
              "yesterdayWindow-btn yesterdayWindow-btn--claim",
              phase === "idle" && "yesterdayWindow-btn--breathe",
              phase === "claiming" && "yesterdayWindow-btn--sent",
            )}
            whileTap={YESTERDAY_BTN_TAP}
            disabled={phase !== "idle"}
            onClick={onClaim}
          />
        </span>
      </div>
      {/* VIEW BONUS & MISSIONS */}
      <div className="yesterdayWindow-layer yesterdayWindow-view">
        <span className="yesterdayWindow-viewSpot">
          <MotionButton
            className={clsx(
              "yesterdayWindow-btn yesterdayWindow-btn--view",
              phase === "claimed" && "yesterdayWindow-btn--breathe",
            )}
            whileTap={YESTERDAY_BTN_TAP}
            disabled={phase !== "claimed"}
            onClick={onView}
          />
        </span>
      </div>
      {/* 右上角關閉 */}
      <span className="yesterdayWindow-closeSpot">
        <MotionButton
          className="yesterdayWindow-close"
          disabled={phase === "closed"}
          onClick={onClose}
        />
      </span>
    </div>
  ),
)

export default YesterdayWindow
