import DemoCard from "../DemoCard"
import { playSceneClaim, SCENE_BTN_HOVER, SCENE_BTN_TAP } from "./animations"
import Face, { Backdrop } from "./components/Face"
import Loading from "./components/Loading"
import {
  getSceneCoinShare,
  SCENE_BTN_TEXT,
  SCENE_CLAIMABLE,
  SCENE_CLAIMED_BEFORE,
  SCENE_COINS_ALL,
  SCENE_COINS_ONE,
  SCENE_LOADING_STEPS,
  SCENE_MISSIONS,
  SCENE_RESET_MS,
  SCENE_SLOW_RATE,
  SCENE_VISITS,
  type SceneMissionStatus,
  type SceneVisit,
  sumSceneRewards,
} from "./constants"
import {
  isReducedMotion,
  playSceneEnter,
  stopSceneCues,
} from "./enterAnimations"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { formatThousand } from "@/utils/tool"
import { useCountDown, useMemoizedFn, useUnmount } from "ahooks"
import clsx from "clsx"
import {
  type CSSProperties,
  memo,
  type MouseEvent,
  useEffect,
  useRef,
  useState,
} from "react"

/** 任務重置倒數 */
const ResetCountdown = memo(() => {
  /** 剩下的時、分、秒 */
  const [, { hours, minutes, seconds }] = useCountDown({
    leftTime: SCENE_RESET_MS,
  })

  return (
    <span className="sceneEnterDemo-reset">
      Missions reset in{" "}
      {[hours, minutes, seconds]
        .map((value) => String(value).padStart(2, "0"))
        .join(":")}
    </span>
  )
})

/** 載入接整頁進場 */
const SceneEnterDemo = memo(() => {
  /** 這一次播放：第幾次、會員怎麼進來的、用幾倍速 */
  const [play, setPlay] = useState<{
    key: number
    visit: SceneVisit
    rate: number
  }>({ key: 0, visit: "first", rate: 1 })
  /** 載入進度 */
  const [percent, setPercent] = useState(0)
  /** 載入畫面還在 */
  const [isLoading, setIsLoading] = useState(true)
  /** 按過領取的等級 */
  const [claimed, setClaimed] = useState<number[]>([])
  /** 領了、錢還沒飛走的金額 */
  const [leaving, setLeaving] = useState(0)
  /** 今天已經入帳多少 */
  const [today, setToday] = useState(SCENE_CLAIMED_BEFORE)
  /** 最近一次領取多了多少 */
  const [gain, setGain] = useState(0)
  /** 手機畫面 */
  const phoneRef = useRef<HTMLDivElement>(null)
  /** 待領看板的圖示 */
  const claimIconRef = useRef<HTMLSpanElement>(null)
  /** 收掉還在播的領取 */
  const stopClaimsRef = useRef<(() => void)[]>([])

  /** 當天再進來 */
  const isAgain = play.visit !== "first"

  // 從頭播一次：進度一步一步推到滿 → 進場
  useEffect(() => {
    if (!phoneRef.current) return
    const timers = SCENE_LOADING_STEPS.map((step) =>
      window.setTimeout(() => setPercent(step.percent), step.at),
    )
    const stop = playSceneEnter(phoneRef.current, {
      isAgain,
      rate: play.rate,
      onDone: () => setIsLoading(false),
    })
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer))
      stop()
    }
  }, [play.key, play.rate, isAgain])
  useUnmount(() => stopClaimsRef.current.forEach((stop) => stop()))

  /** 每一條要自己帶著背後那一段底 */
  const isFolding = isLoading && !isReducedMotion()
  /** 畫面上已領的等級 */
  const claimedLevels = play.visit === "empty" ? SCENE_CLAIMABLE : claimed
  /** 任務卡，領過的換成已領 */
  const missions = SCENE_MISSIONS.map((mission) =>
    claimedLevels.includes(mission.value)
      ? { ...mission, status: "claimed" as const }
      : mission,
  )
  /** 還能領的等級 */
  const claimable = missions
    .filter((mission) => mission.status === "claim")
    .map((mission) => mission.value)
  /** 待領看板上的金額 */
  const unclaimed = sumSceneRewards(claimable) + leaving

  /** 照這種進來方式從頭播一次，還在飛的先收掉；當天第一次會把領過的還原 */
  const replay = useMemoizedFn((visit: SceneVisit, rate = 1) => {
    stopClaimsRef.current.forEach((stop) => stop())
    stopClaimsRef.current = []
    const nextClaimed = visit === "first" ? [] : claimed
    setClaimed(nextClaimed)
    setLeaving(0)
    setToday(
      SCENE_CLAIMED_BEFORE +
        sumSceneRewards(visit === "empty" ? SCENE_CLAIMABLE : nextClaimed),
    )
    setPercent(0)
    setIsLoading(true)
    setPlay((prev) => ({ key: prev.key + 1, visit, rate }))
  })
  /** 重播目前選的這一種 */
  const handleReplay = useMemoizedFn(() => replay(play.visit))
  /** 慢放目前選的這一種，播完就回到正常速度 */
  const handleSlow = useMemoizedFn(() => replay(play.visit, SCENE_SLOW_RATE))
  /** 領這幾級：不用再提醒 → 按鈕立刻變已領 → 錢飛走一枚，待領金額少一份 → 到一枚，今日金額加一份 */
  const claim = useMemoizedFn((levels: number[], from: HTMLElement) => {
    if (!phoneRef.current || !levels.length) return
    const total = sumSceneRewards(levels)
    const count = levels.length > 1 ? SCENE_COINS_ALL : SCENE_COINS_ONE
    stopSceneCues(phoneRef.current)
    setClaimed((prev) => [...prev, ...levels])
    setLeaving((prev) => prev + total)
    stopClaimsRef.current.push(
      playSceneClaim(phoneRef.current, {
        from,
        count,
        rate: isLoading ? play.rate : 1,
        onLeave: (index) =>
          setLeaving((prev) => prev - getSceneCoinShare(total, count, index)),
        onArrive: (index, isStacked) => {
          // 上一筆的金額還浮著 → 加在一起
          if (!index) setGain((prev) => (isStacked ? prev + total : total))
          setToday((prev) => prev + getSceneCoinShare(total, count, index))
        },
      }),
    )
  })
  /** 點一鍵領取 → 能領的全部領掉，錢從旁邊的圖示飛出去 */
  const handleClaimAll = useMemoizedFn((e: MouseEvent<HTMLButtonElement>) =>
    claim(claimable, claimIconRef.current ?? e.currentTarget),
  )
  /** 點任務卡的按鈕 → 能領的才領 */
  const handleMissionClick = useMemoizedFn(
    (value: number, status: SceneMissionStatus, button: HTMLElement) => {
      if (status === "claim") claim([value], button)
    },
  )

  return (
    <DemoCard
      className={styles.sceneEnterDemo}
      title="載入接整頁進場"
      desc="活動頁從載入畫面到整頁就位的進場。區塊由上往下排的活動頁都能用，最先攤平哪一塊由頁面指定。載入畫面的長相不變；換主題圖時，圖、底色、邊框色跟著換，順序與時間都不變。展示區可以往下捲、可以按領取，看不清先後就按慢放。"
      note="整頁像摺好的紙，從進度條往上下攤開，能領的錢最先攤平"
      onReplay={handleReplay}
      controls={[
        { label: "慢放", onClick: handleSlow },
        ...SCENE_VISITS.map(({ value, label }) => ({
          label,
          isActive: value === play.visit,
          onClick: () => replay(value),
        })),
      ]}
    >
      <DemoCard.Col>
        <div ref={phoneRef} className="sceneEnterDemo-phone">
          {/* 可捲動的整頁：底 → 主視覺 → 今日看板 → 公告 → 待領看板 → 任務卡 */}
          <div
            className={clsx(
              "sceneEnterDemo-scroller",
              isFolding && "sceneEnterDemo-scroller--folding",
            )}
          >
            <div className="sceneEnterDemo-content">
              <Backdrop hasBanner />

              {/* 主視覺 */}
              <Face
                isFolding={isFolding}
                hasBanner
                className="sceneEnterDemo-face--hero"
              />

              {/* 今日獎勵看板 */}
              <Face
                isFolding={isFolding}
                hasBanner
                className="sceneEnterDemo-face--today"
              >
                <section className="sceneEnterDemo-board">
                  <span className="sceneEnterDemo-ribbon">Reward Board</span>
                  <span className="sceneEnterDemo-icon sceneEnterDemo-icon--today" />
                  <div className="sceneEnterDemo-boardInfo">
                    <span className="sceneEnterDemo-boardLabel">
                      Cash Bonus Claimed Today
                    </span>
                    <span className="sceneEnterDemo-amount">
                      <span className="sceneEnterDemo-gain">
                        +₱{formatThousand(gain, 0)}
                      </span>
                      <span className="sceneEnterDemo-today">
                        ₱{formatThousand(today, 0)}
                      </span>
                    </span>
                  </div>
                </section>
              </Face>

              {/* 公告 */}
              <Face
                isFolding={isFolding}
                className="sceneEnterDemo-face--notice"
              >
                <div className="sceneEnterDemo-notice">
                  <span className="sceneEnterDemo-avatar" />
                  <span className="sceneEnterDemo-user">63****218</span>
                  <span className="sceneEnterDemo-claimed">CLAIMED</span>
                  <span className="sceneEnterDemo-noticeAmount">₱588</span>
                </div>
              </Face>

              {/* 待領看板 */}
              <Face
                isFolding={isFolding}
                isMain
                className="sceneEnterDemo-face--claim"
              >
                <section className="sceneEnterDemo-board">
                  <span className="sceneEnterDemo-ribbon">
                    Unclaimed Rewards
                  </span>
                  <span
                    ref={claimIconRef}
                    className={clsx(
                      "sceneEnterDemo-icon sceneEnterDemo-icon--claim",
                      !unclaimed && "sceneEnterDemo-icon--empty",
                    )}
                  />
                  <div className="sceneEnterDemo-boardInfo">
                    <span className="sceneEnterDemo-amount">
                      <span
                        className={clsx(
                          claimable.length && "sceneEnterDemo-cueAmount",
                        )}
                      >
                        ₱{formatThousand(unclaimed, 0)}
                      </span>
                    </span>
                    <span
                      className={clsx(claimable.length && "sceneEnterDemo-cue")}
                    >
                      <MotionButton
                        key={play.key}
                        className="sceneEnterDemo-claimAll"
                        disabled={!claimable.length}
                        whileHover={SCENE_BTN_HOVER}
                        whileTap={SCENE_BTN_TAP}
                        onClick={handleClaimAll}
                      >
                        {claimable.length ? "CLAIM ALL" : "ALL CLAIMED"}
                      </MotionButton>
                    </span>
                    <ResetCountdown />
                  </div>
                </section>
              </Face>

              {/* 任務卡 */}
              <ul className="sceneEnterDemo-list">
                {missions.map((mission, index) => (
                  <li
                    key={mission.value}
                    style={{ zIndex: missions.length - index }}
                  >
                    <Face
                      isFolding={isFolding}
                      className="sceneEnterDemo-face--card"
                    >
                      <div
                        className={clsx(
                          "sceneEnterDemo-card",
                          mission.isTopUp && "sceneEnterDemo-card--alt",
                          mission.status === "claimed" &&
                            "sceneEnterDemo-card--claimed",
                        )}
                      >
                        {/* 等級 → 當前與目標 */}
                        <div className="sceneEnterDemo-cardRow">
                          <span className="sceneEnterDemo-level">
                            Lv.{mission.value}
                          </span>
                          {mission.isTopUp && (
                            <span className="sceneEnterDemo-topUpTag">
                              TOP-UP MISSION
                            </span>
                          )}
                          <span className="sceneEnterDemo-progress">
                            {formatThousand(mission.current, 0)}/
                            {formatThousand(mission.target, 0)}
                          </span>
                        </div>
                        {/* 進度條 */}
                        <span className="sceneEnterDemo-track">
                          <span
                            className="sceneEnterDemo-fill"
                            style={
                              {
                                "--progress": mission.current / mission.target,
                              } as CSSProperties
                            }
                          />
                        </span>
                        {/* 獎金 → 按鈕 */}
                        <div className="sceneEnterDemo-cardRow">
                          <span className="sceneEnterDemo-reward">
                            <span className="sceneEnterDemo-coins" />₱
                            {formatThousand(mission.reward, 0)}
                          </span>
                          <MotionButton
                            key={play.key}
                            className={`sceneEnterDemo-btn sceneEnterDemo-btn--${mission.status}`}
                            disabled={mission.status === "claimed"}
                            whileHover={SCENE_BTN_HOVER}
                            whileTap={SCENE_BTN_TAP}
                            onClick={(e) =>
                              handleMissionClick(
                                mission.value,
                                mission.status,
                                e.currentTarget,
                              )
                            }
                          >
                            {SCENE_BTN_TEXT[mission.status]}
                          </MotionButton>
                        </div>
                      </div>
                    </Face>
                  </li>
                ))}
              </ul>

              {/* 領取時飛的錢 */}
              <div className="sceneEnterDemo-flyLayer">
                <span className="sceneEnterDemo-fly" />
              </div>
            </div>
          </div>
          {/* 看板捲出畫面時，頂端的今日金額 */}
          <div className="sceneEnterDemo-todayBar" aria-hidden>
            Claimed Today
            <span className="sceneEnterDemo-gain">
              +₱{formatThousand(gain, 0)}
            </span>
            <span className="sceneEnterDemo-todayBarAmount">
              ₱{formatThousand(today, 0)}
            </span>
          </div>
          {/* 載入畫面 */}
          {isLoading && <Loading key={play.key} percent={percent} />}
        </div>
      </DemoCard.Col>
    </DemoCard>
  )
})

export default SceneEnterDemo
