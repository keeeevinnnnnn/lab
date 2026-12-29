import { type PlayingTracks, playTracks } from "../../tracks"
import DemoCard from "../DemoCard"
import { buildClaimAllScene } from "./animations"
import ClaimAllPhone from "./components/ClaimAllPhone"
import {
  CLAIM_ALL_COUNTS,
  CLAIM_ALL_EARLY_AT,
  CLAIM_ALL_FAILED_MS,
  CLAIM_ALL_LAG_MS,
  CLAIM_ALL_NORMAL,
  CLAIM_ALL_RESET_MS,
  CLAIM_ALL_TOAST_MS,
  CLAIM_ALL_TRIALS,
  type ClaimAllCount,
  type ClaimAllPhase,
  type ClaimAllTrial,
  getClaimAllRewards,
} from "./constants"
import { RUSH_RATE } from "./detail/plans/shared"
import { buildStackPlan, calmStack, getStackStops } from "./detail/plans/stack"
import styles from "./index.module.scss"
import {
  useDebounceEffect,
  useMemoizedFn,
  useTimeout,
  useUnmount,
  useUpdateLayoutEffect,
} from "ahooks"
import { noop, sum } from "lodash"
import { memo, useMemo, useRef, useState } from "react"

/** 一鍵領取：按領取全部 → 開窗一關一關加 → 按 CONFIRM 入帳 */
const ClaimAllDemo = memo(() => {
  /** 走到哪一步 */
  const [phase, setPhase] = useState<ClaimAllPhase>("idle")
  /** 一次領幾關 */
  const [current, setCurrent] = useState<ClaimAllCount>("max")
  /** 這一次怎麼播 & 領取全部是不是自動按 */
  const [run, setRun] = useState({ trial: CLAIM_ALL_NORMAL, isAuto: false })
  /** 要不要顯示沒領到的提示 */
  const [isFailed, setIsFailed] = useState(false)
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
      if (run.isAuto && phase === "idle") claim(run.trial)
    },
    [run, phase],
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

  /** 目前領到哪幾關 */
  const { levels, note } =
    CLAIM_ALL_COUNTS.find((item) => item.value === current) ??
    CLAIM_ALL_COUNTS[0]
  /** 每一關各領多少 */
  const shares = useMemo(() => getClaimAllRewards(levels), [levels])

  /** 回到可以領的樣子 */
  const reset = useMemoizedFn(() => {
    motionRef.current?.stop()
    motionRef.current = null
    setPhase("idle")
    setIsFailed(false)
    setRun({ trial: CLAIM_ALL_NORMAL, isAuto: false })
  })

  /** 領取全部：送出 → 領到就開窗，窗一到位就能按 CONFIRM；沒領到就跳提示 */
  const claim = useMemoizedFn(async (trial: ClaimAllTrial) => {
    const stage = phoneRef.current
    if (!stage || phase !== "idle") return
    const { rate, replyMs, isClaimed, isEarly } = trial
    const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    /** 減少動態：當作只有一筆，直接是總額 */
    const plan = isCalm
      ? calmStack(buildStackPlan({ replyMs, isClaimed, shares: [sum(shares)] }))
      : buildStackPlan({ replyMs, isClaimed, shares })
    const { endAt, closeAt, confirmAt } = plan
    const stops = getStackStops(plan)
    setIsFailed(false)
    setPhase("playing")
    motionRef.current?.stop()
    const motion = playTracks({
      endAt,
      ...stops,
      rate,
      build: (track) => buildClaimAllScene(plan, stage, track),
    })
    motionRef.current = motion
    // 數到可以再按的那一刻，畫面照樣往下播；沒領到要等入口晃完
    const readyAt = confirmAt ?? closeAt + CLAIM_ALL_FAILED_MS
    await playTracks({ endAt: readyAt, rate, build: noop }).finished
    if (motionRef.current !== motion) return
    if (!isClaimed) {
      setRun({ trial, isAuto: false })
      setIsFailed(true)
      setPhase("idle")
      return
    }
    setPhase("ready")
    if (!isEarly) return
    const earlyMs = (stops.holdAt - readyAt) * CLAIM_ALL_EARLY_AT
    await playTracks({ endAt: earlyMs, rate, build: noop }).finished
    if (motionRef.current === motion) confirm()
  })

  /** 按 CONFIRM → 還沒加完的一口氣加完 → 關窗，看板的金額往上加 */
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
    setRun({ trial: CLAIM_ALL_NORMAL, isAuto: false })
    claim(CLAIM_ALL_NORMAL)
  })

  /** 換一種播法 → 從頭自己播一次 */
  const handleTrial = useMemoizedFn((trial: ClaimAllTrial) => {
    reset()
    setRun({ trial, isAuto: true })
  })

  /** 重播：從頭自己播一次 */
  const handleReplay = useMemoizedFn(() => handleTrial(CLAIM_ALL_NORMAL))

  /** 換關數 → 從頭自己播一次 */
  const handleCountChange = useMemoizedFn((value: ClaimAllCount) => {
    setCurrent(value)
    handleTrial(CLAIM_ALL_NORMAL)
  })

  return (
    <DemoCard
      className={styles.claimAllDemo}
      title="一鍵領取"
      desc="按領取全部，後端說領到了才開窗。等級標籤一關一關滑到正中間，金額跟著一路往上跑，加完換 YOU HAVE WON! 滑進來。關數越多加得越快，最多 2.5 秒播完。窗會一直停著，按下 CONFIRM 才往上離開，不用等它加完；看板往上頂一下、今日已領跑到新的數，任務卡全部變成已領。沒領到就不開窗，只跳提示。"
      note={run.trial.note ?? note}
      onReplay={handleReplay}
      controls={[
        ...CLAIM_ALL_TRIALS.map((trial) => ({
          label: trial.label,
          onClick: () => handleTrial(trial),
        })),
        ...CLAIM_ALL_COUNTS.map((item) => ({
          label: item.label,
          isActive: item.value === current,
          onClick: () => handleCountChange(item.value),
        })),
      ]}
    >
      <DemoCard.Col>
        <ClaimAllPhone
          key={current}
          ref={phoneRef}
          levels={levels}
          shares={shares}
          phase={phase}
          isFailed={isFailed}
          onClaim={handleClaim}
          onConfirm={confirm}
        />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default ClaimAllDemo
