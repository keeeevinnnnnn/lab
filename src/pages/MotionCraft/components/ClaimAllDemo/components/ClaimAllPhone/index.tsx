import TaskCard from "../../../ClaimCoinDemo/components/TaskCard"
import {
  type ClaimAllPhase,
  getClaimAllChars,
  getClaimAllGlyphScale,
  getClaimAllLevelImage,
  getClaimAllRoll,
} from "../../constants"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import clsx from "clsx"
import { sum } from "lodash"
import { type CSSProperties, forwardRef, memo } from "react"

/** 一條會跑的金額：每一格疊成一長條，框裡一次露一格；第一格拆成一個字一個字 */
const Strip = memo(({ from, to }: { from: number; to: number }) => {
  const [first, ...rows] = getClaimAllRoll(from, to)
  return (
    <span className="claimPhone-stripFrame">
      <span className="claimPhone-strip">
        <span className="claimPhone-stripRow claimPhone-stripRow--split">
          {Array.from(first).map((char, index) => (
            <b key={index} data-digit={index} className="claimPhone-digit">
              {char}
            </b>
          ))}
        </span>
        {rows.map((text, index) => (
          <span key={index} className="claimPhone-stripRow">
            {text}
          </span>
        ))}
      </span>
    </span>
  )
})

/** 窗裡的金額：₱ → 數字 & 逗號，一個字一格 */
const Glyphs = memo(({ amount }: { amount: number }) => (
  <span
    className="claimPhone-glyphs"
    style={{ "--glyph-scale": getClaimAllGlyphScale(amount) } as CSSProperties}
  >
    {getClaimAllChars(amount).map((char, index) => {
      const digit = Number(char)
      const isDigit = Number.isInteger(digit)
      return (
        <span
          key={index}
          data-char={index}
          className={clsx(
            "claimPhone-char",
            char === "₱" && "claimPhone-char--peso",
            char === "," && "claimPhone-char--comma",
          )}
        >
          {isDigit && (
            <i
              className="claimPhone-digits"
              style={{ "--row": digit } as CSSProperties}
            />
          )}
        </span>
      )
    })}
  </span>
))

type ClaimAllPhoneProps = {
  /** 領到哪幾關 */
  levels: number[]
  /** 每一關各領多少，任務卡只露出前三張 */
  shares: number[]
  /** 走到哪一步 */
  phase?: ClaimAllPhase
  /** 沒領到 */
  isFailed?: boolean
  /** 對照頁的小格：整頁縮小，露出看板、入口與窗 */
  isMini?: boolean
  /** 按領取全部，不給就只是一張圖 */
  onClaim?: () => void
  /** 按 CONFIRM，不給就只是一張圖 */
  onConfirm?: () => void
}

/** 手機畫面：看板 → 入口 → 任務卡 → 壓暗 → 領到的窗 → 沒領到的提示 */
const ClaimAllPhone = memo(
  forwardRef<HTMLDivElement, ClaimAllPhoneProps>(
    (
      { levels, shares, phase = "idle", isFailed, isMini, onClaim, onConfirm },
      ref,
    ) => {
      /** 一共領多少 */
      const amount = sum(shares)
      /** 全部領完了 */
      const isClaimed = phase === "claimed"
      /** 露出來的三張任務卡是第幾關 */
      const cardImages = Object.fromEntries(
        levels
          .slice(0, 3)
          .map((level, index) => [
            `--card-level-${index + 1}`,
            getClaimAllLevelImage(level),
          ]),
      ) as CSSProperties

      return (
        <div
          ref={ref}
          data-morph="card"
          className={clsx(
            styles.claimPhone,
            isClaimed && styles["claimPhone--claimed"],
            isFailed && styles["claimPhone--failed"],
            isMini && styles["claimPhone--mini"],
          )}
        >
          <div className="claimPhone-view">
            {/* 窗後面的整頁 */}
            <div className="claimPhone-page">
              {/* 看板：今日已領 */}
              <div className="claimPhone-board">
                <span className="claimPhone-figure" />
                <i className="claimPhone-glow" />
                <span className="claimPhone-total">
                  <Strip from={0} to={amount} />
                </span>
              </div>
              {/* 入口：待領金額 → 領取全部 → 幾點重置 */}
              <div className="claimPhone-panel">
                <span className="claimPhone-unclaimed">
                  <Strip from={amount} to={0} />
                </span>
                <span className="claimPhone-btnWrap">
                  {onClaim ? (
                    <MotionButton
                      className="claimPhone-btn"
                      disabled={phase !== "idle"}
                      onClick={onClaim}
                    />
                  ) : (
                    <i className="claimPhone-btn" />
                  )}
                </span>
                <span className="claimPhone-btnDone" />
                <span className="claimPhone-reset">
                  <span className="claimPhone-resetTime">08:24:16</span>
                </span>
              </div>
              {/* 三張任務卡 */}
              <div className="claimPhone-cards" style={cardImages}>
                {shares.slice(0, 3).map((share, index) => (
                  <TaskCard
                    key={index}
                    phase={isClaimed ? "claimed" : "idle"}
                    amount={share}
                  >
                    <span className="taskCard-btn" />
                  </TaskCard>
                ))}
              </div>
            </div>
            {/* 壓暗：整頁 & 只留入口亮著 & 只留看板與入口亮著 */}
            <i className="claimPhone-mask" />
            <i className="claimPhone-light claimPhone-light--panel" />
            <i className="claimPhone-light claimPhone-light--top" />
            {/* 窗：圖、YOU HAVE WON!、等級標籤、CONFIRM → 金額 */}
            <div className="claimPhone-window">
              <div className="claimPhone-picture">
                <div className="claimPhone-cut">
                  <div className="claimPhone-cutInner">
                    <div className="claimPhone-art">
                      {/* YOU HAVE WON! 與掃過字的光，外框負責把兩頭淡掉 */}
                      <span className="claimPhone-wonFrame">
                        <span className="claimPhone-won">
                          <span className="claimPhone-wonText">
                            <i className="claimPhone-shine" />
                          </span>
                        </span>
                      </span>
                      {/* 等級標籤 */}
                      <span className="claimPhone-levels">
                        {levels.map((level, index) => (
                          <i
                            key={level}
                            className={`claimPhone-level claimPhone-level--${index + 1}`}
                            style={
                              {
                                "--level-image": getClaimAllLevelImage(level),
                              } as CSSProperties
                            }
                          />
                        ))}
                      </span>
                      <span className="claimPhone-confirmWrap">
                        {onConfirm ? (
                          <MotionButton
                            className="claimPhone-confirm"
                            disabled={phase !== "ready"}
                            onClick={onConfirm}
                          />
                        ) : (
                          <i className="claimPhone-confirm" />
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <Glyphs amount={amount} />
            </div>
            {/* 沒領到的提示 */}
            <span role="status" className="claimPhone-toast">
              Claim failed, please try again
            </span>
          </div>
        </div>
      )
    },
  ),
)

export default ClaimAllPhone
