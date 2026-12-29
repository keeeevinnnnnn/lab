import { type PlayingTracks, playTracks } from "../../tracks"
import DemoCard from "../DemoCard"
import {
  buildCalmClaim,
  getCalmClaimEnd,
  settleClaimButton,
} from "./animations"
import ClaimScreen from "./components/ClaimScreen"
import {
  CLAIM_COIN_PRESS_MS,
  CLAIM_COIN_REPLIES,
  CLAIM_COIN_RESET_MS,
  CLAIM_COIN_SLOW_RATE,
  CLAIM_COIN_TOAST_MS,
  type ClaimCoinPhase,
  type ClaimCoinReply,
} from "./constants"
import { buildClaimScene } from "./detail/animations"
import { buildClaimPlan } from "./detail/plans"
import styles from "./index.module.scss"
import {
  useMemoizedFn,
  useTimeout,
  useUnmount,
  useUpdateLayoutEffect,
} from "ahooks"
import { noop } from "lodash"
import { memo, useRef, useState } from "react"

/** 領取鈕變金幣：看板 & 任務卡 */
const ClaimCoinDemo = memo(() => {
  /** 後端怎麼回 */
  const [reply, setReply] = useState<ClaimCoinReply>("fast")
  /** 任務卡的階段 */
  const [phase, setPhase] = useState<ClaimCoinPhase>("idle")
  /** 要不要顯示沒領到的提示 */
  const [isFailed, setIsFailed] = useState(false)
  /** 等一下自己按下去的速度，沒有排就是 null */
  const [autoRate, setAutoRate] = useState<number | null>(null)
  /** 手機畫面 */
  const screenRef = useRef<HTMLDivElement>(null)
  /** 正在播的這一次 */
  const motionRef = useRef<PlayingTracks | null>(null)

  useUnmount(() => motionRef.current?.stop())
  // 播完 → 畫面改由樣式維持，動畫收掉
  useUpdateLayoutEffect(() => {
    if (phase !== "playing") motionRef.current?.stop()
  }, [phase])
  // 重播、慢放、換回法 → 先看得到原本的按鈕，再自己按下去
  useTimeout(
    () => claim(autoRate ?? 1),
    autoRate === null ? undefined : CLAIM_COIN_PRESS_MS,
  )
  // 領完過一陣子 → 回到可以領的樣子
  useTimeout(
    () => reset(),
    phase === "claimed" ? CLAIM_COIN_RESET_MS : undefined,
  )
  useTimeout(
    () => setIsFailed(false),
    isFailed ? CLAIM_COIN_TOAST_MS : undefined,
  )

  /** 目前這種回法 */
  const { ask, note } =
    CLAIM_COIN_REPLIES.find((item) => item.value === reply) ??
    CLAIM_COIN_REPLIES[0]

  /** 回到可以領的樣子 */
  const reset = useMemoizedFn(() => {
    motionRef.current?.stop()
    motionRef.current = null
    setPhase("idle")
    setIsFailed(false)
    setAutoRate(null)
  })

  /** 領取：送出的同時開始播 → 領到就停在已領，沒領到就變回按鈕 */
  const claim = useMemoizedFn(async (rate: number) => {
    const stage = screenRef.current
    if (!stage) return
    reset()
    const { isClaimed } = ask
    const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const plan = buildClaimPlan("split", ask)
    const motion = playTracks({
      endAt: isCalm ? getCalmClaimEnd(ask) : plan.endAt,
      rate,
      build: (track) => {
        if (isCalm) return buildCalmClaim(stage, ask, track)
        settleClaimButton(stage, track)
        buildClaimScene({ stage, plan, ask, track })
      },
    })
    motionRef.current = motion
    setPhase("playing")
    if (isClaimed) {
      if (await motion.finished) setPhase("claimed")
      return
    }
    // 沒領到：開始打開就出現提示，變回按鈕就能再按
    const [failAt, readyAt] = isCalm
      ? [ask.replyMs, getCalmClaimEnd(ask)]
      : [plan.leaveAt, plan.doneAt]
    await playTracks({ endAt: failAt, rate, build: noop }).finished
    if (motionRef.current !== motion) return
    setIsFailed(true)
    await playTracks({ endAt: readyAt - failAt, rate, build: noop }).finished
    if (motionRef.current === motion) setPhase("idle")
  })

  /** 按下領取：正在領或已經領了就不理會 */
  const handleClaim = useMemoizedFn(() => {
    if (phase === "idle") claim(1)
  })

  /** 重播：回到原本的樣子 → 自己按一次 */
  const handleReplay = useMemoizedFn(() => {
    reset()
    setAutoRate(1)
  })

  /** 慢放：回到原本的樣子 → 自己按一次，整段放慢 */
  const handleSlow = useMemoizedFn(() => {
    reset()
    setAutoRate(CLAIM_COIN_SLOW_RATE)
  })

  /** 換一種回法 → 回到原本的樣子 → 自己按一次 */
  const handleReplyChange = useMemoizedFn((value: ClaimCoinReply) => {
    reset()
    setReply(value)
    setAutoRate(1)
  })

  return (
    <DemoCard
      className={styles.claimCoinDemo}
      title="領取鈕變金幣"
      desc="按下領取，按鈕收成一顆圓往上拋，翻面變成金幣，在最高點分開：空殼掉回原位變成已領，金幣直直往上衝進看板的金額。按鈕是一張完整的圖就做得到，不用請設計拆圖層；斜切的按鈕收合時，會補上一顆同色的圓。"
      note={note}
      onReplay={handleReplay}
      controls={[
        { label: "慢放", onClick: handleSlow },
        ...CLAIM_COIN_REPLIES.map((item) => ({
          label: item.label,
          isActive: item.value === reply,
          onClick: () => handleReplyChange(item.value),
        })),
      ]}
    >
      <DemoCard.Col>
        <ClaimScreen
          ref={screenRef}
          phase={phase}
          isFailed={isFailed}
          onClaim={handleClaim}
        />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default ClaimCoinDemo
