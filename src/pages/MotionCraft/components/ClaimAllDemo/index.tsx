import { type PlayingTracks, playTracks } from "../../tracks"
import DemoCard from "../DemoCard"
import { buildClaimAllScene } from "./animations"
import ClaimAllPhone from "./components/ClaimAllPhone"
import {
  CLAIM_ALL_CASES,
  CLAIM_ALL_FAILED_MS,
  CLAIM_ALL_LAG_MS,
  CLAIM_ALL_RESET_MS,
  CLAIM_ALL_SLOW_RATE,
  CLAIM_ALL_TOAST_MS,
  type ClaimAllCase,
  type ClaimAllPhase,
} from "./constants"
import { CLAIM_ALL_WAY_PLANS } from "./detail/plans"
import { RUSH_RATE } from "./detail/plans/shared"
import { calmStack, getStackStops } from "./detail/plans/stack"
import styles from "./index.module.scss"
import {
  useDebounceEffect,
  useMemoizedFn,
  useTimeout,
  useUnmount,
  useUpdateLayoutEffect,
} from "ahooks"
import { noop, sum } from "lodash"
import { memo, useRef, useState } from "react"

/** 一鍵領取：按領取全部 → 開窗一關一關加 → 按 CONFIRM 入帳 */
const ClaimAllDemo = memo(() => {
  /** 走到哪一步 */
  const [phase, setPhase] = useState<ClaimAllPhase>("idle")
  /** 目前看哪一種情況 */
  const [current, setCurrent] = useState<ClaimAllCase>("small")
  /** 要不要顯示沒領到的提示 */
  const [isFailed, setIsFailed] = useState(false)
  /** 這一次自動播 & 播放速度，沒有在自動播就是 null */
  const [auto, setAuto] = useState<{ rate: number } | null>(null)
  /** 手機畫面 */
  const phoneRef = useRef<HTMLDivElement>(null)
  /** 正在播的這一次 */
  const motionRef = useRef<PlayingTracks | null>(null)

  useUnmount(() => motionRef.current?.stop())
  // 播完 → 畫面改由樣式維持，動畫收掉
  useUpdateLayoutEffect(() => {
    if (phase === "idle" || phase === "claimed") motionRef.current?.stop()
  }, [phase])
  // 自動播只按領取全部，CONFIRM 留給使用者；每按一次重播都重新數
  useDebounceEffect(
    () => {
      if (auto && phase === "idle") claim(auto.rate)
    },
    [auto, phase],
    { wait: CLAIM_ALL_LAG_MS },
  )
  // 領完過一陣子 → 回到可以領的樣子
  useTimeout(
    () => reset(),
    phase === "claimed" ? CLAIM_ALL_RESET_MS : undefined,
  )
  useTimeout(
    () => setIsFailed(false),
    isFailed ? CLAIM_ALL_TOAST_MS : undefined,
  )

  /** 目前這種情況 */
  const { ask, note } =
    CLAIM_ALL_CASES.find((item) => item.value === current) ?? CLAIM_ALL_CASES[0]

  /** 回到可以領的樣子 */
  const reset = useMemoizedFn(() => {
    motionRef.current?.stop()
    motionRef.current = null
    setPhase("idle")
    setIsFailed(false)
    setAuto(null)
  })

  /** 領取全部：送出 → 領到就開窗，窗一到位就能按 CONFIRM；沒領到就跳提示 */
  const claim = useMemoizedFn(async (rate: number) => {
    const stage = phoneRef.current
    if (!stage || phase !== "idle") return
    const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const { build } = CLAIM_ALL_WAY_PLANS.stack
    /** 減少動態：當作只有一筆，直接是總額 */
    const plan = isCalm
      ? calmStack(build({ ...ask, shares: [sum(ask.shares)] }))
      : build(ask)
    const { endAt, closeAt, confirmAt } = plan
    setIsFailed(false)
    setPhase("playing")
    motionRef.current?.stop()
    const motion = playTracks({
      endAt,
      ...getStackStops(plan),
      rate,
      build: (track) => buildClaimAllScene(plan, stage, track),
    })
    motionRef.current = motion
    // 數到可以再按的那一刻，畫面照樣往下播；沒領到要等入口晃完
    const readyAt = confirmAt ?? closeAt + CLAIM_ALL_FAILED_MS
    await playTracks({ endAt: readyAt, rate, build: noop }).finished
    if (motionRef.current !== motion) return
    if (ask.isClaimed) return setPhase("ready")
    setAuto(null)
    setIsFailed(true)
    setPhase("idle")
  })

  /** 自己按 CONFIRM → 還沒加完的一口氣加完 → 關窗，看板的金額往上加 */
  const handleConfirm = useMemoizedFn(async () => {
    const motion = motionRef.current
    if (!motion || phase !== "ready") return
    setAuto(null)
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

  /** 重播：從頭自己播一次 */
  const handleReplay = useMemoizedFn(() => {
    reset()
    setAuto({ rate: 1 })
  })

  /** 慢放：從頭自己播一次，整段放慢 */
  const handleSlow = useMemoizedFn(() => {
    reset()
    setAuto({ rate: CLAIM_ALL_SLOW_RATE })
  })

  /** 換一種情況 → 從頭自己播一次 */
  const handleCaseChange = useMemoizedFn((value: ClaimAllCase) => {
    reset()
    setCurrent(value)
    setAuto({ rate: 1 })
  })

  return (
    <DemoCard
      className={styles.claimAllDemo}
      title="一鍵領取"
      desc="按領取全部，後端說領到了才開窗。等級標籤一關一關滑到正中間，金額跟著一路往上跑，加完標籤滑走、換 YOU HAVE WON! 滑進來，再掃過一道光。窗會一直停著，按下 CONFIRM 才往上離開，看板往上頂一下、今日已領亮起來跑到新的數，任務卡全部變成已領。沒領到就不開窗，只跳提示。"
      note={note}
      onReplay={handleReplay}
      controls={[
        { label: "慢放", onClick: handleSlow },
        ...CLAIM_ALL_CASES.map((item) => ({
          label: item.label,
          isActive: item.value === current,
          onClick: () => handleCaseChange(item.value),
        })),
      ]}
    >
      <DemoCard.Col>
        <ClaimAllPhone
          ref={phoneRef}
          shares={ask.shares}
          phase={phase}
          isFailed={isFailed}
          onClaim={handleClaim}
          onConfirm={handleConfirm}
        />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default ClaimAllDemo
