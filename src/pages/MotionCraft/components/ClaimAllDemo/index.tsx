import { type PlayingTracks, playTracks } from "../../tracks"
import DemoCard from "../DemoCard"
import { buildClaimAllScene } from "./animations"
import ClaimAllPhone from "./components/ClaimAllPhone"
import {
  CLAIM_ALL_AUTO_MS,
  CLAIM_ALL_CASES,
  CLAIM_ALL_RESET_MS,
  CLAIM_ALL_SLOW_RATE,
  CLAIM_ALL_TOAST_MS,
  type ClaimAllCase,
  type ClaimAllPhase,
} from "./constants"
import styles from "./index.module.scss"
import { calmClaimAllPlan } from "./plans/common"
import { buildNowPlan } from "./plans/now"
import {
  useMemoizedFn,
  useTimeout,
  useUnmount,
  useUpdateLayoutEffect,
} from "ahooks"
import { noop } from "lodash"
import { memo, useRef, useState } from "react"

/** 一鍵領取：按領取全部 → 開窗看金額 → 按 CONFIRM 入帳 */
const ClaimAllDemo = memo(() => {
  /** 走到哪一步 */
  const [phase, setPhase] = useState<ClaimAllPhase>("idle")
  /** 目前看哪一種情況 */
  const [current, setCurrent] = useState<ClaimAllCase>("small")
  /** 要不要顯示沒領到的提示 */
  const [isFailed, setIsFailed] = useState(false)
  /** 自己一步一步按下去的速度，沒有在自動播就是 null */
  const [autoRate, setAutoRate] = useState<number | null>(null)
  /** 手機畫面 */
  const phoneRef = useRef<HTMLDivElement>(null)
  /** 正在播的這一次 */
  const motionRef = useRef<PlayingTracks | null>(null)

  useUnmount(() => motionRef.current?.stop())
  // 播完 → 畫面改由樣式維持，動畫收掉
  useUpdateLayoutEffect(() => {
    if (phase === "idle" || phase === "claimed") motionRef.current?.stop()
  }, [phase])
  // 自動播：每一步停一下再按下去
  useTimeout(
    () => claim(autoRate ?? 1),
    autoRate !== null && phase === "idle" ? CLAIM_ALL_AUTO_MS.claim : undefined,
  )
  useTimeout(
    () => confirm(),
    autoRate !== null && phase === "ready"
      ? CLAIM_ALL_AUTO_MS.confirm
      : undefined,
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
    setAutoRate(null)
  })

  /** 領取全部：送出 → 領到就開窗，CONFIRM 出現就能按；沒領到就跳提示 */
  const claim = useMemoizedFn(async (rate: number) => {
    const stage = phoneRef.current
    if (!stage || phase !== "idle") return
    const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const nowPlan = buildNowPlan(ask)
    const plan = isCalm ? calmClaimAllPlan(nowPlan) : nowPlan
    setIsFailed(false)
    setPhase("playing")
    motionRef.current?.stop()
    const motion = playTracks({
      endAt: plan.endAt,
      holdAt: plan.closeAt,
      rate,
      build: (track) => buildClaimAllScene(plan, stage, track),
    })
    motionRef.current = motion
    // 數到可以按的那一刻，畫面照樣往下播
    const readyAt = plan.confirmAt ?? plan.closeAt
    await playTracks({ endAt: readyAt, rate, build: noop }).finished
    if (motionRef.current !== motion) return
    if (ask.isClaimed) return setPhase("ready")
    setAutoRate(null)
    setIsFailed(true)
    setPhase("idle")
  })

  /** 按 CONFIRM → 關窗，錢加進看板 */
  const confirm = useMemoizedFn(async () => {
    const motion = motionRef.current
    if (!motion || phase !== "ready") return
    setPhase("closing")
    motion.resume()
    const isDone = await motion.finished
    if (isDone) setPhase("claimed")
  })

  /** 自己按領取全部 → 後面也自己來 */
  const handleClaim = useMemoizedFn(() => {
    setAutoRate(null)
    claim(1)
  })

  /** 自己按 CONFIRM */
  const handleConfirm = useMemoizedFn(() => {
    setAutoRate(null)
    confirm()
  })

  /** 重播：從頭自己播一次 */
  const handleReplay = useMemoizedFn(() => {
    reset()
    setAutoRate(1)
  })

  /** 慢放：從頭自己播一次，整段放慢 */
  const handleSlow = useMemoizedFn(() => {
    reset()
    setAutoRate(CLAIM_ALL_SLOW_RATE)
  })

  /** 換一種情況 → 從頭自己播一次 */
  const handleCaseChange = useMemoizedFn((value: ClaimAllCase) => {
    reset()
    setCurrent(value)
    setAutoRate(1)
  })

  return (
    <DemoCard
      className={styles.claimAllDemo}
      title="一鍵領取"
      desc="按領取全部，後端說領到了才開窗。金額從 0 跑到底，停一拍寫出 YOU HAVE WON!，CONFIRM 才彈出來。按下 CONFIRM 關窗，看板的今日已領加上這一筆，任務卡全部變成已領。沒領到就不開窗，只跳提示。"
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
