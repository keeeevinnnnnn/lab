import { type PlayingTracks, playTracks } from "../../tracks"
import DemoCard from "../DemoCard"
import {
  YESTERDAY_LAG_MS,
  YESTERDAY_REOPEN_MS,
  YESTERDAY_TOAST_MS,
  type YesterdayPhase,
  type YesterdayTrial,
} from "../YesterdayClaimDemo/constants"
import {
  closeYesterdayDialog,
  YESTERDAY_CLOSE_MS,
} from "../YesterdayClaimDemo/plans/shared"
import type { YesterdayPlan } from "../YesterdayClaimDemo/plans/types"
import { buildBankScene } from "./animations"
import BankPhone from "./components/BankPhone"
import { BANK_NORMAL, BANK_TRIALS } from "./constants"
import styles from "./index.module.scss"
import { BANK_FLOW } from "./plans"
import { useMemoizedFn, useTimeout, useUnmount } from "ahooks"
import { noop } from "lodash"
import { memo, useRef, useState } from "react"

/** 昨日獎金投進小豬：開窗 → 按 Claim → 換成今天的獎金與任務 */
const YesterdayBankDemo = memo(() => {
  /** 走到哪一步 */
  const [phase, setPhase] = useState<YesterdayPhase>("closed")
  /** 這一次怎麼播 & Claim 是不是自動按 */
  const [run, setRun] = useState({ trial: BANK_NORMAL, isAuto: true })
  /** 要不要顯示沒領到的提示 */
  const [isFailed, setIsFailed] = useState(false)
  /** 手機畫面 */
  const phoneRef = useRef<HTMLDivElement>(null)
  /** 這一輪播過的每一段，窗重新打開才一起收掉 */
  const motionsRef = useRef<PlayingTracks[]>([])
  /** 窗關掉多久後再打開（ms），沒領到的等提示消失 */
  const reopenMs = isFailed ? YESTERDAY_TOAST_MS : YESTERDAY_REOPEN_MS

  useUnmount(() => clear())
  // 自動播 → 可以按之後停一下，自己按 Claim
  useTimeout(
    () => claim(),
    run.isAuto && phase === "idle"
      ? YESTERDAY_LAG_MS / run.trial.rate
      : undefined,
  )
  // 窗關掉過一陣子 → 再打開，換使用者自己按
  useTimeout(
    () => open(BANK_NORMAL, false),
    phase === "closed" && motionsRef.current.length ? reopenMs : undefined,
  )

  /** 收掉這一輪播過的每一段 */
  const clear = useMemoizedFn(() => {
    motionsRef.current.forEach((motion) => motion.stop())
    motionsRef.current = []
  })

  /** 播一段，播到 readyAt 回 true；中途換成別段就回 false。減少動態時不播過程，等 calmMs 直接換成最後的樣子 */
  const play = useMemoizedFn(
    async (plan: YesterdayPlan, rate: number, calmMs = 0) => {
      const stage = phoneRef.current
      if (!stage) return false
      const isCalm = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches
      /** 播到哪一刻，後面就可以接下一步 */
      const nextAt = isCalm ? calmMs : (plan.readyAt ?? plan.endAt)
      const start = () => {
        const motion = playTracks({
          endAt: plan.endAt,
          rate,
          resumeAt: plan.endAt - 1,
          build: (track) => buildBankScene(plan, stage, track),
        })
        motionsRef.current.push(motion)
        return motion
      }
      if (!isCalm) start()
      const timer = playTracks({ endAt: nextAt, rate, build: noop })
      motionsRef.current.push(timer)
      if (!(await timer.finished)) return false
      if (motionsRef.current[motionsRef.current.length - 1] !== timer)
        return false
      if (isCalm) start().resume()
      return true
    },
  )

  /** 打開窗 → 可以按 Claim */
  const open = useMemoizedFn(async (trial: YesterdayTrial, isAuto: boolean) => {
    clear()
    setRun({ trial, isAuto })
    setIsFailed(false)
    setPhase("opening")
    if (await play(BANK_FLOW.open, trial.rate)) setPhase("idle")
  })

  /** 按 Claim → 領到就換成今天的獎金與任務；沒領到就關窗、跳提示 */
  const claim = useMemoizedFn(async () => {
    if (phase !== "idle") return
    const { rate, replyMs, isClaimed } = run.trial
    setPhase("claiming")
    const plan = BANK_FLOW.claim({
      replyMs,
      isClaimed,
      pressedMs: motionsRef.current[0]?.now(),
    })
    if (!(await play(plan, rate, replyMs))) return
    setIsFailed(!isClaimed)
    setPhase(isClaimed ? "claimed" : "closed")
  })

  /** 關窗：按右上角，或按 View Bonus & Missions 去活動頁 */
  const close = useMemoizedFn(async () => {
    if (phase === "closed") return
    const plan = {
      motions: closeYesterdayDialog(0),
      endAt: YESTERDAY_CLOSE_MS,
    }
    if (await play(plan, 1)) setPhase("closed")
  })

  /** 重播：從開窗自己播一次 */
  const handleReplay = useMemoizedFn(() => open(BANK_NORMAL, true))

  /** 自己按 Claim → 後面也自己來 */
  const handleClaim = useMemoizedFn(() => {
    setRun(({ trial }) => ({ trial, isAuto: false }))
    claim()
  })

  return (
    <DemoCard
      className={styles.yesterdayBankDemo}
      title="昨日獎金投進小豬"
      desc="跟「昨日獎金補領」同一個窗、換成這次的新設計稿。背景與金豬從頭到尾都在，按 Claim 領到之後，直接換成今天的獎金與任務。"
      note={run.trial.note}
      onReady={handleReplay}
      onReplay={handleReplay}
      controls={BANK_TRIALS.map((trial) => ({
        label: trial.label,
        onClick: () => open(trial, true),
      }))}
    >
      <DemoCard.Col>
        <BankPhone
          ref={phoneRef}
          amount={run.trial.amount}
          phase={phase}
          isFailed={isFailed}
          onClaim={handleClaim}
          onView={close}
          onClose={close}
        />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default YesterdayBankDemo
