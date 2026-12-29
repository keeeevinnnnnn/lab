import { loadCompareImages } from "../ComparePage/constants"
import DemoCard from "../DemoCard"
import { playSceneClaim } from "./animations"
import ScenePhone from "./components/ScenePhone"
import {
  getSceneBefore,
  getSceneCoinShare,
  SCENE_BEFORE_OPTIONS,
  SCENE_COINS_ALL,
  SCENE_COINS_ONE,
  SCENE_LOADING_STEPS,
  SCENE_SLOW_RATE,
  type SceneBefore,
  sumSceneRewards,
} from "./constants"
import { isReducedMotion, playSceneEnter, stopSceneCues } from "./enter"
import styles from "./index.module.scss"
import { useMemoizedFn, useUnmount } from "ahooks"
import { memo, useEffect, useRef, useState } from "react"

/** 載入接整頁進場 */
const SceneEnterDemo = memo(() => {
  /** 這一次播放：第幾次、用幾倍速 */
  const [play, setPlay] = useState({ key: 0, rate: 1 })
  /** 載入進度 */
  const [percent, setPercent] = useState(0)
  /** 載入畫面還在 */
  const [isLoading, setIsLoading] = useState(true)
  /** 按過領取的等級 */
  const [claimed, setClaimed] = useState<number[]>([])
  /** 領了、錢還沒飛走的金額 */
  const [leaving, setLeaving] = useState(0)
  /** 進頁面前今天領過了沒 */
  const [before, setBefore] = useState<SceneBefore>("claimed")
  /** 今天已經入帳多少 */
  const [today, setToday] = useState(() => getSceneBefore("claimed"))
  /** 最近一次領取多了多少 */
  const [gain, setGain] = useState(0)
  /** 手機畫面 */
  const phoneRef = useRef<HTMLDivElement>(null)
  /** 收掉還在播的領取 */
  const stopClaimsRef = useRef<(() => void)[]>([])

  // 從頭播一次：先停在第一步等圖到齊 → 進度一步一步推到滿 → 進場
  useEffect(() => {
    const phone = phoneRef.current
    if (!phone) return
    /** 這一次播放已經收掉 */
    let isStopped = false
    let timers: number[] = []
    let stop = () => {}
    setPercent(SCENE_LOADING_STEPS[0].percent)
    void loadCompareImages(phone).then(() => {
      if (isStopped) return
      timers = SCENE_LOADING_STEPS.map((step) =>
        window.setTimeout(() => setPercent(step.percent), step.at),
      )
      stop = playSceneEnter(phone, {
        way: "popup",
        rate: play.rate,
        onDone: () => setIsLoading(false),
      })
    })
    return () => {
      isStopped = true
      timers.forEach((timer) => window.clearTimeout(timer))
      stop()
    }
  }, [play])
  useUnmount(() => stopClaimsRef.current.forEach((stop) => stop()))

  /** 從頭播一次：還在飛的先收掉，領過的還原 */
  const replay = useMemoizedFn((rate: number, nextBefore = before) => {
    stopClaimsRef.current.forEach((stop) => stop())
    stopClaimsRef.current = []
    setClaimed([])
    setLeaving(0)
    setBefore(nextBefore)
    setToday(getSceneBefore(nextBefore))
    setPercent(0)
    setIsLoading(true)
    setPlay((prev) => ({ key: prev.key + 1, rate }))
  })
  /** 重播 */
  const handleReplay = useMemoizedFn(() => replay(1))
  /** 慢放，播完就回到正常速度 */
  const handleSlow = useMemoizedFn(() => replay(SCENE_SLOW_RATE))
  /** 領這幾級：不用再提醒 → 按鈕立刻變已領 → 錢飛走一枚，待領金額少一份 → 到一枚，今日金額加一份 */
  const handleClaim = useMemoizedFn((levels: number[], button: HTMLElement) => {
    const phone = phoneRef.current
    if (!phone || !levels.length) return
    const isAll = button.classList.contains("scenePhone-claimAll")
    const chest = phone.querySelector<HTMLElement>(".scenePhone-chest")
    const total = sumSceneRewards(levels)
    const count = levels.length > 1 ? SCENE_COINS_ALL : SCENE_COINS_ONE
    stopSceneCues(phone)
    setClaimed((prev) => [...prev, ...levels])
    setLeaving((prev) => prev + total)
    stopClaimsRef.current.push(
      playSceneClaim(phone, {
        // 一鍵領取的錢從寶箱飛出來
        from: (isAll && chest) || button,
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

  return (
    <DemoCard
      className={styles.sceneEnterDemo}
      title="載入接整頁進場"
      desc="活動頁從載入畫面到整頁就位的進場。區塊由上往下排的活動頁都能用，最先攤平哪一塊由頁面指定。載入畫面的長相不變；換主題圖時，圖、底色、邊框色跟著換，順序與時間都不變。今天領過的話，看板的金額接著從 0 滾上來；往下捲，任務卡的進度條看得到了才長出來。展示區可以往下捲、可以按領取，看不清先後就按慢放。"
      note="像翻開立體書：頁面從進度條往上下攤開，看板先立起來，任務卡跟著一張張站好"
      isSelfLoading
      onReplay={handleReplay}
      controls={[
        { label: "慢放", onClick: handleSlow },
        ...SCENE_BEFORE_OPTIONS.map(({ value, label }) => ({
          label,
          isActive: value === before,
          onClick: () => replay(1, value),
        })),
      ]}
    >
      <DemoCard.Col>
        <ScenePhone
          key={play.key}
          ref={phoneRef}
          percent={isLoading ? percent : undefined}
          isFolding={isLoading && !isReducedMotion()}
          before={before}
          claimed={claimed}
          leaving={leaving}
          today={today}
          gain={gain}
          onClaim={handleClaim}
        />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default SceneEnterDemo
