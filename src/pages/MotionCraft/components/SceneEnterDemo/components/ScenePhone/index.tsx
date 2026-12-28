import { getFlightRoll } from "../../../ClaimCoinDemo/landing"
import { SCENE_BTN_HOVER, SCENE_BTN_TAP } from "../../animations"
import {
  getSceneClaimable,
  SCENE_CLAIMED_BEFORE,
  SCENE_MISSIONS,
  SCENE_RESET_MS,
  sumSceneRewards,
} from "../../constants"
import Face, { Backdrop } from "../Face"
import Loading from "../Loading"
import MissionCard from "../MissionCard"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { formatThousand } from "@/utils/tool"
import { useCountDown } from "ahooks"
import clsx from "clsx"
import { forwardRef, memo } from "react"

/** 還沒有人按過領取 */
const NO_CLAIMED: number[] = []

/** 任務重置倒數 */
const ResetCountdown = memo(() => {
  /** 剩下的時、分、秒 */
  const [, { hours, minutes, seconds }] = useCountDown({
    leftTime: SCENE_RESET_MS,
  })

  return (
    <span className="scenePhone-reset">
      {[hours, minutes, seconds]
        .map((value) => String(value).padStart(2, "0"))
        .join(":")}
    </span>
  )
})

type StripProps = {
  amount: number
  /** 要從 0 往上跑 */
  isRolling: boolean
}

/** 看板上的金額：從 0 跑到底的每一格疊成一長條；不用跑或是 0 就只有一格 */
const Strip = memo(({ amount, isRolling }: StripProps) => {
  const texts =
    isRolling && amount
      ? getFlightRoll(0, amount)
      : [`₱${formatThousand(amount)}`]
  return (
    <span className="scenePhone-strip">
      {texts.map((text, index) => (
        <span key={index} className="scenePhone-money scenePhone-row">
          {text}
        </span>
      ))}
    </span>
  )
})

type ScenePhoneProps = {
  /** 載入進度，不給就是已經載好、載入畫面卸下了 */
  percent?: number
  /** 整頁正在攤開，每一條要自己帶著背後那一段底 */
  isFolding?: boolean
  /** 按過領取的等級 */
  claimed?: number[]
  /** 領了、錢還沒飛走的金額 */
  leaving?: number
  /** 今天已經入帳多少 */
  today?: number
  /** 最近一次領取多了多少 */
  gain?: number
  /** 對照頁的小格：只露出中間那一段 */
  isMini?: boolean
  /** 按領取：領哪幾級、按的是哪一顆；不給就只是一張圖 */
  onClaim?: (levels: number[], button: HTMLElement) => void
}

/** 活動頁的手機畫面：可捲動的整頁 → 頂端的今日金額 → 載入畫面 */
const ScenePhone = memo(
  forwardRef<HTMLDivElement, ScenePhoneProps>(
    (
      {
        percent,
        isFolding = false,
        claimed = NO_CLAIMED,
        leaving = 0,
        today = SCENE_CLAIMED_BEFORE,
        gain = 0,
        isMini,
        onClaim,
      },
      ref,
    ) => {
      /** 還能領的等級 */
      const claimable = getSceneClaimable(claimed)
      /** 待領看板上的金額 */
      const unclaimed = sumSceneRewards(claimable) + leaving

      return (
        <div
          data-morph="card"
          className={clsx(
            styles.scenePhone,
            isMini && styles["scenePhone--mini"],
          )}
        >
          <div ref={ref} className="scenePhone-view">
            {/* 可捲動的整頁：底 → 主視覺 → 今日看板 → 公告 → 待領看板 → 任務卡 → 頁底 */}
            <div
              className={clsx(
                "scenePhone-scroller",
                isFolding && "scenePhone-scroller--folding",
              )}
            >
              <div className="scenePhone-content">
                <Backdrop hasBanner />

                {/* 主視覺 */}
                <Face
                  isFolding={isFolding}
                  hasBanner
                  className="scenePhone-face--hero"
                />

                {/* 今日獎勵看板 */}
                <Face
                  isFolding={isFolding}
                  hasBanner
                  className="scenePhone-face--today"
                >
                  <section className="scenePhone-board scenePhone-board--today">
                    <span className="scenePhone-figure" />
                    <span className="scenePhone-gain">
                      +₱{formatThousand(gain, 0)}
                    </span>
                    <span className="scenePhone-today">
                      <Strip amount={today} isRolling={isFolding} />
                    </span>
                  </section>
                </Face>

                {/* 公告 */}
                <Face isFolding={isFolding} className="scenePhone-face--notice">
                  <div className="scenePhone-notice">
                    <span className="scenePhone-avatar" />
                    <span className="scenePhone-user">63****218</span>
                    <span className="scenePhone-claimedTag" />
                    <span className="scenePhone-money scenePhone-noticeAmount">
                      ₱588
                    </span>
                  </div>
                </Face>

                {/* 待領看板 */}
                <Face
                  isFolding={isFolding}
                  isMain
                  className="scenePhone-face--claim"
                >
                  <section className="scenePhone-board scenePhone-board--claim">
                    <span className="scenePhone-chest" />
                    <span className="scenePhone-amount">
                      <Strip amount={unclaimed} isRolling={isFolding} />
                    </span>
                    <span className="scenePhone-claimAllSlot">
                      {onClaim ? (
                        <MotionButton
                          className={clsx(
                            "scenePhone-claimAll",
                            !claimable.length && "scenePhone-claimAll--done",
                          )}
                          disabled={!claimable.length}
                          whileHover={SCENE_BTN_HOVER}
                          whileTap={SCENE_BTN_TAP}
                          onClick={(e) => onClaim(claimable, e.currentTarget)}
                        >
                          <span className="scenePhone-read">Claim All</span>
                        </MotionButton>
                      ) : (
                        <span className="scenePhone-claimAll" />
                      )}
                    </span>
                    <span className="scenePhone-resetTag">
                      <ResetCountdown />
                    </span>
                  </section>
                </Face>

                {/* 任務卡 */}
                <ul className="scenePhone-list">
                  {SCENE_MISSIONS.map((mission, index) => (
                    <li
                      key={mission.value}
                      style={{ zIndex: SCENE_MISSIONS.length - index }}
                    >
                      <Face
                        isFolding={isFolding}
                        className="scenePhone-face--card"
                      >
                        <MissionCard
                          mission={mission}
                          status={
                            claimed.includes(mission.value)
                              ? "claimed"
                              : mission.status
                          }
                          onClaim={onClaim}
                        />
                      </Face>
                    </li>
                  ))}
                </ul>

                {/* 頁底 */}
                <span className="scenePhone-footer" />

                {/* 領取時飛的錢 */}
                <div className="scenePhone-flyLayer">
                  <span className="scenePhone-fly" />
                </div>
              </div>
            </div>
            {/* 看板捲出畫面時，頂端的今日金額 */}
            <div className="scenePhone-todayBar" aria-hidden>
              Claimed Today
              <span className="scenePhone-gain">
                +₱{formatThousand(gain, 0)}
              </span>
              <span className="scenePhone-money scenePhone-todayBarAmount">
                ₱{formatThousand(today)}
              </span>
            </div>
            {/* 載入畫面 */}
            {percent !== undefined && <Loading percent={percent} />}
          </div>
        </div>
      )
    },
  ),
)

export default ScenePhone
