import { getFlightRoll } from "../../../ClaimCoinDemo/landing"
import { SCENE_BTN_HOVER, SCENE_BTN_TAP } from "../../animations"
import {
  getSceneBefore,
  getSceneClaimable,
  SCENE_MISSIONS,
  SCENE_RESET_MS,
  type SceneBefore,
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
    <b>
      {[hours, minutes, seconds]
        .map((value) => String(value).padStart(2, "0"))
        .join(":")}
    </b>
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
        <span key={index} className="scenePhone-row">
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
  /** 進頁面前今天領過了沒 */
  before?: SceneBefore
  /** 按過領取的等級 */
  claimed?: number[]
  /** 領了、錢還沒飛走的金額 */
  leaving?: number
  /** 今天已經入帳多少，不給就是進頁面前領過的 */
  today?: number
  /** 最近一次領取多了多少 */
  gain?: number
  /** 對照頁的小格：只露出中間那一段 */
  isMini?: boolean
  /** 按領取：領哪幾級、按的是哪一顆；不給就只是一張圖 */
  onClaim?: (levels: number[], button: HTMLElement) => void
}

/** 活動頁的手機畫面：可捲動的整頁 → 頂端的今日已領 → 載入畫面 */
const ScenePhone = memo(
  forwardRef<HTMLDivElement, ScenePhoneProps>(
    (
      {
        percent,
        isFolding = false,
        before = "claimed",
        claimed = NO_CLAIMED,
        leaving = 0,
        today,
        gain = 0,
        isMini,
        onClaim,
      },
      ref,
    ) => {
      /** 任務卡 */
      const missions = SCENE_MISSIONS[before]
      /** 還能領的等級 */
      const claimable = getSceneClaimable(missions, claimed)
      /** 看板上的待領金額 */
      const unclaimed = sumSceneRewards(claimable) + leaving
      /** 今日已領的金額 */
      const todayAmount = today ?? getSceneBefore(before)

      return (
        <div
          data-morph="card"
          className={clsx(
            styles.scenePhone,
            isMini && styles["scenePhone--mini"],
          )}
        >
          <div ref={ref} className="scenePhone-view">
            {/* 可捲動的整頁：底 → 主視覺 → 看板 → 任務卡 → 頁底 */}
            <div
              className={clsx(
                "scenePhone-scroller",
                isFolding && "scenePhone-scroller--folding",
              )}
            >
              <div className="scenePhone-content">
                <Backdrop hasBanner />

                {/* 主視覺 & 規則鈕 */}
                <Face
                  isFolding={isFolding}
                  hasBanner
                  className="scenePhone-face--hero"
                >
                  <span className="scenePhone-rules">
                    <span>RULES</span>
                  </span>
                </Face>

                {/* 看板：寶箱 → 標題牌 → 待領金額 → 一鍵領取 → 重置倒數 → 今日已領 */}
                <Face
                  isFolding={isFolding}
                  isMain
                  className="scenePhone-face--claim"
                >
                  <section className="scenePhone-board">
                    <span className="scenePhone-chest" />
                    <span className="scenePhone-plate">
                      <svg viewBox="0 0 238 36">
                        <path id="scenePlate" d="M33 27.6Q117 18 204 28.6" />
                        <text>
                          <textPath href="#scenePlate" startOffset="50%">
                            Unclaimed Mission Rewards
                          </textPath>
                        </text>
                      </svg>
                    </span>
                    <span className="scenePhone-pill">
                      <span className="scenePhone-amount">
                        <i className="scenePhone-coin" />
                        <span className="scenePhone-money">
                          <Strip amount={unclaimed} isRolling={isFolding} />
                        </span>
                      </span>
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
                          Claim All
                        </MotionButton>
                      ) : (
                        <span className="scenePhone-claimAll">Claim All</span>
                      )}
                    </span>
                    <span className="scenePhone-reset">
                      <i className="scenePhone-clock" />
                      Daily Missions reset in: <ResetCountdown />
                    </span>
                    <span className="scenePhone-todayRow">
                      <span className="scenePhone-pile" />
                      Cash Bonus Claimed Today
                      <span className="scenePhone-gain">
                        +₱{formatThousand(gain, 0)}
                      </span>
                      <span className="scenePhone-today">
                        <Strip amount={todayAmount} isRolling={isFolding} />
                      </span>
                    </span>
                  </section>
                </Face>

                {/* 任務卡 */}
                <ul className="scenePhone-list">
                  {missions.map((mission) => (
                    <li key={mission.value}>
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
            {/* 看板捲出畫面時，頂端的今日已領 */}
            <div className="scenePhone-todayBar" aria-hidden>
              <span className="scenePhone-pile" />
              Claimed Today
              <span className="scenePhone-gain">
                +₱{formatThousand(gain, 0)}
              </span>
              <span className="scenePhone-todayBarAmount">
                ₱{formatThousand(todayAmount)}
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
