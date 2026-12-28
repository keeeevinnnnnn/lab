import { isPageMorphingBack } from "../../pageMorph"
import { type PlayingTracks, playTracks } from "../../tracks"
import DemoCard from "../DemoCard"
import { buildGameScene } from "./animations"
import GamePhone from "./components/GamePhone"
import {
  GAME_LISTS,
  GAME_REPLY_MS,
  GAME_SLOW_RATE,
  GAME_SLOW_REPLY_MS,
  type GameTab,
} from "./constants"
import styles from "./index.module.scss"
import { buildNowPlan } from "./plans/now"
import { useMemoizedFn } from "ahooks"
import { uniq } from "lodash"
import { memo, useLayoutEffect, useRef, useState } from "react"

type GameRun = {
  /** 畫面上原本是哪一類的遊戲，第一次進頁面就沒有 */
  from?: GameTab
  /** 選中底從哪一類滑過來，第一次進頁面就沒有 */
  tabFrom?: GameTab
  /** 換上哪一類 */
  to: GameTab
  /** 多久才拿到遊戲（ms） */
  replyMs: number
  /** 播放速度 */
  rate: number
}

/** 遊戲列表與徽章：進頁面、換分類、沒有遊戲 */
const GameListDemo = memo(() => {
  /** 有沒有分類頁籤 */
  const [hasTabs, setHasTabs] = useState(true)
  /** 選中的分類 */
  const [tab, setTab] = useState<GameTab>("all")
  /** 正在換上的這一批，換完就沒有；從對照頁走回來時列表本來就在 */
  const [run, setRun] = useState<GameRun | null>(() =>
    isPageMorphingBack()
      ? null
      : { to: "all", replyMs: GAME_REPLY_MS, rate: 1 },
  )
  /** 手機畫面 */
  const phoneRef = useRef<HTMLDivElement>(null)
  /** 正在播的這一次 */
  const motionRef = useRef<PlayingTracks | null>(null)

  // 換上一批 → 從頭播，播完由樣式維持；系統設定減少動態就直接換掉
  useLayoutEffect(() => {
    const stage = phoneRef.current
    if (!run || !stage) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return setRun(null)
    const { from, tabFrom, to, replyMs, rate } = run
    const plan = buildNowPlan({
      moment: from ? "switch" : "enter",
      replyMs,
      games: GAME_LISTS[to],
      before: from ? GAME_LISTS[from] : [],
      lags: [],
    })
    const motion = playTracks({
      endAt: plan.endAt,
      rate,
      build: (track) =>
        buildGameScene({ stage, track, plan, from, tabFrom, to }),
    })
    motionRef.current = motion
    motion.finished.then((isDone) => {
      if (isDone) setRun(null)
    })
    return () => motion.stop()
  }, [run])

  /** 遊戲列表和頁籤列都捲回最前面 */
  const resetScroll = useMemoizedFn((...names: string[]) =>
    names.forEach((name) =>
      phoneRef.current
        ?.querySelector(name)
        ?.scrollTo({ top: 0, left: 0, behavior: "auto" }),
    ),
  )

  /** 第一次進頁面 */
  const enter = useMemoizedFn((options?: Partial<GameRun>) => {
    resetScroll(".gamePhone-list", ".gamePhone-tabs")
    setTab("all")
    setRun({ to: "all", replyMs: GAME_REPLY_MS, rate: 1, ...options })
  })

  /** 換到另一類：遊戲還沒回來就又換，留在畫面上的是原本那一類，選中底從剛剛點的那一顆出發 */
  const switchTo = useMemoizedFn((to: GameTab, replyMs: number) => {
    if (to === tab) return
    const isWaiting = !!run && (motionRef.current?.now() ?? 0) < run.replyMs
    const from = isWaiting ? run.from : tab
    if (from !== to) resetScroll(".gamePhone-list")
    setTab(to)
    setRun({ from, tabFrom: tab, to, replyMs, rate: 1 })
  })

  /** 點分類 */
  const handleTabChange = useMemoizedFn((value: GameTab) =>
    switchTo(value, GAME_REPLY_MS),
  )

  /** 看網路很慢 → 換一次分類；沒有頁籤就重新進一次頁面 */
  const handleSlowNet = useMemoizedFn(() => {
    if (!hasTabs) return enter({ replyMs: GAME_SLOW_REPLY_MS })
    switchTo(tab === "slots" ? "arcade" : "slots", GAME_SLOW_REPLY_MS)
  })

  /** 換成有頁籤或沒頁籤 → 重新進一次頁面 */
  const handleHasTabs = useMemoizedFn((value: boolean) => {
    setHasTabs(value)
    enter()
  })

  return (
    <DemoCard
      className={styles.gameListDemo}
      title="遊戲列表與徽章"
      desc="進頁面或換分類，遊戲從左上往右下一張張浮上來，每張落定後在左上角蓋上返水比例的徽章。手機裡的分類可以點；往左拖到最後的 Numeric，是沒有遊戲的樣子。"
      note="每張遊戲落定後，再蓋上比例徽章"
      onReplay={() => enter()}
      controls={[
        { label: "慢放", onClick: () => enter({ rate: GAME_SLOW_RATE }) },
        { label: "看網路很慢", onClick: handleSlowNet },
        {
          label: "有頁籤",
          isActive: hasTabs,
          onClick: () => handleHasTabs(true),
        },
        {
          label: "沒有頁籤",
          isActive: !hasTabs,
          onClick: () => handleHasTabs(false),
        },
      ]}
    >
      <DemoCard.Col>
        <GamePhone
          ref={phoneRef}
          tab={tab}
          lists={run?.from ? uniq([run.from, run.to]) : [tab]}
          hasTabs={hasTabs}
          onTabChange={handleTabChange}
        />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default GameListDemo
