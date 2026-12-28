import { type PlayingTracks, playTracks } from "../../tracks"
import type { ClaimAllPhase } from "../ClaimAllDemo/constants"
import { RUSH_RATE } from "../ClaimAllDemo/detail/plans/shared"
import { calmStack, getStackStops } from "../ClaimAllDemo/detail/plans/stack"
import DemoCard from "../DemoCard"
import { buildLevelScene } from "./animations"
import LevelPhone from "./components/LevelPhone"
import {
  getLevelShares,
  LEVEL_CASES,
  LEVEL_CLAIM_LAG_MS,
  LEVEL_EARLY_AT,
  LEVEL_EARLY_NOTE,
  LEVEL_REPLY_MS,
  LEVEL_RESET_MS,
  LEVEL_SLOW_RATE,
  type LevelCase,
  type LevelWay,
} from "./constants"
import styles from "./index.module.scss"
import { buildLevelPlan } from "./plan"
import {
  useDebounceEffect,
  useMemoizedFn,
  useTimeout,
  useUnmount,
  useUpdateLayoutEffect,
} from "ahooks"
import { noop, sum } from "lodash"
import { memo, useMemo, useRef, useState } from "react"

/** 卡片上用的等級標籤 */
const CARD_WAYS: LevelWay[] = ["belt"]

/** 逐關加總：按領取全部 → 開窗一關一關加 → 按 CONFIRM 入帳 */
const LevelSumDemo = memo(() => {
  /** 走到哪一步 */
  const [phase, setPhase] = useState<ClaimAllPhase>("idle")
  /** 目前看哪一種情況 */
  const [current, setCurrent] = useState<LevelCase>("max")
  /** 這一次自動播 & 播放速度，沒有在自動播就是 null */
  const [auto, setAuto] = useState<{ rate: number } | null>(null)
  /** 自動播時，沒加完就按 CONFIRM */
  const [isEarly, setIsEarly] = useState(false)
  /** 手機畫面 */
  const phoneRef = useRef<HTMLDivElement>(null)
  /** 正在播的這一次 */
  const motionRef = useRef<PlayingTracks | null>(null)

  /** 目前這種情況 */
  const { levels, note } =
    LEVEL_CASES.find((item) => item.value === current) ?? LEVEL_CASES[0]
  /** 這一次的完整時間表 */
  const plan = useMemo(
    () =>
      buildLevelPlan("belt", {
        replyMs: LEVEL_REPLY_MS,
        shares: getLevelShares(levels),
        isClaimed: true,
      }),
    [levels],
  )
  /** 提早按時，能按之後多久按 CONFIRM（ms） */
  const confirmLag =
    (getStackStops(plan).holdAt - (plan.confirmAt ?? 0)) * LEVEL_EARLY_AT

  useUnmount(() => motionRef.current?.stop())
  // 播完 → 畫面改由樣式維持，動畫收掉
  useUpdateLayoutEffect(() => {
    if (phase === "idle" || phase === "claimed") motionRef.current?.stop()
  }, [phase])
  // 自動播只按領取全部，CONFIRM 留給使用者；提早按才會連 CONFIRM 一起按；每按一次重播都重新數
  useDebounceEffect(
    () => {
      if (auto && phase === "idle") claim(auto.rate)
    },
    [auto, phase],
    { wait: LEVEL_CLAIM_LAG_MS },
  )
  useTimeout(
    () => confirm(),
    isEarly && phase === "ready" ? confirmLag : undefined,
  )
  // 領完過一陣子 → 回到可以領的樣子
  useTimeout(() => reset(), phase === "claimed" ? LEVEL_RESET_MS : undefined)

  /** 回到可以領的樣子 */
  const reset = useMemoizedFn(() => {
    motionRef.current?.stop()
    motionRef.current = null
    setPhase("idle")
    setAuto(null)
    setIsEarly(false)
  })

  /** 領取全部：送出 → 領到就開窗，窗一到位就能按 CONFIRM */
  const claim = useMemoizedFn(async (rate: number) => {
    const stage = phoneRef.current
    if (!stage || phase !== "idle") return
    const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    /** 減少動態：當作只有一筆，直接是總額 */
    const calmPlan = () => {
      const shares = [sum(getLevelShares(levels))]
      const ask = { replyMs: LEVEL_REPLY_MS, shares, isClaimed: true }
      const single = buildLevelPlan("belt", ask)
      return { ...single, ...calmStack(single) }
    }
    const playing = isCalm ? calmPlan() : plan
    const stops = getStackStops(playing)
    const { endAt, confirmAt = stops.holdAt } = playing
    setPhase("playing")
    motionRef.current?.stop()
    const motion = playTracks({
      endAt,
      ...stops,
      rate,
      build: (track) => buildLevelScene(playing, stage, track),
    })
    motionRef.current = motion
    // 數到可以按的那一刻，畫面照樣往下播
    await playTracks({ endAt: confirmAt, rate, build: noop }).finished
    if (motionRef.current === motion) setPhase("ready")
  })

  /** 按 CONFIRM → 還沒加完的一口氣加完 → 關窗，錢加進看板 */
  const confirm = useMemoizedFn(async () => {
    const motion = motionRef.current
    if (!motion || phase !== "ready") return
    setPhase("closing")
    motion.hurry(RUSH_RATE)
    await motion.held
    if (motionRef.current !== motion) return
    motion.resume()
    const isDone = await motion.finished
    if (isDone) setPhase("claimed")
  })

  /** 自己按領取全部 → 後面也自己來 */
  const handleClaim = useMemoizedFn(() => {
    setAuto(null)
    claim(1)
  })

  /** 自己按 CONFIRM */
  const handleConfirm = useMemoizedFn(() => {
    setAuto(null)
    setIsEarly(false)
    confirm()
  })

  /** 重播：從頭自己播一次 */
  const handleReplay = useMemoizedFn(() => {
    reset()
    setAuto({ rate: 1 })
  })

  /** 慢放：從頭自己播一次，整段放慢 */
  const handleSlow = useMemoizedFn(() => {
    reset()
    setAuto({ rate: LEVEL_SLOW_RATE })
  })

  /** 提早按：從頭自己播一次，沒加完就按 CONFIRM */
  const handleEarly = useMemoizedFn(() => {
    reset()
    setAuto({ rate: 1 })
    setIsEarly(true)
  })

  /** 換一種情況 → 從頭自己播一次 */
  const handleCaseChange = useMemoizedFn((value: LevelCase) => {
    reset()
    setCurrent(value)
    setAuto({ rate: 1 })
  })

  return (
    <DemoCard
      className={styles.levelSumDemo}
      title="逐關加總"
      desc="一次領好幾關，窗裡的金額一關一關加上去。輪到的那一關在正中間放大，加完往左滑走，下一關從右邊補上，所以幾關都放得下。關數越多加得越快，從領到算起最多 2.5 秒播完；窗一開就能按 CONFIRM，不用等它加完；沒按就一直停著，不會自己關。"
      note={isEarly ? LEVEL_EARLY_NOTE : note}
      onReplay={handleReplay}
      controls={[
        { label: "慢放", onClick: handleSlow },
        { label: "提早按", onClick: handleEarly },
        ...LEVEL_CASES.map((item) => ({
          label: item.label,
          isActive: item.value === current,
          onClick: () => handleCaseChange(item.value),
        })),
      ]}
    >
      <DemoCard.Col>
        <LevelPhone
          key={current}
          ref={phoneRef}
          ways={CARD_WAYS}
          levels={levels}
          phase={phase}
          onClaim={handleClaim}
          onConfirm={handleConfirm}
        />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default LevelSumDemo
