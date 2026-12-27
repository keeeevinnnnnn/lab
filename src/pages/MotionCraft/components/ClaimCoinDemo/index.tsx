import DemoCard from "../DemoCard"
import { CLAIM_COIN_BTN_HOVER, startClaimCoin } from "./animations"
import TaskCard from "./components/TaskCard"
import {
  CLAIM_COIN_PRESS_MS,
  CLAIM_COIN_REPLIES,
  CLAIM_COIN_RESET_MS,
  CLAIM_COIN_SLOW_RATE,
  CLAIM_COIN_TOAST_MS,
  type ClaimCoinPhase,
  type ClaimCoinReply,
  requestClaimCoin,
} from "./constants"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn, useTimeout, useUnmount, useUpdateEffect } from "ahooks"
import clsx from "clsx"
import { memo, useRef, useState } from "react"

/** 領取鈕變金幣：單張任務卡 */
const ClaimCoinDemo = memo(() => {
  /** 後端怎麼回 */
  const [reply, setReply] = useState<ClaimCoinReply>("fast")
  /** 任務卡的階段 */
  const [phase, setPhase] = useState<ClaimCoinPhase>("idle")
  /** 要不要顯示沒領到的提示 */
  const [isFailed, setIsFailed] = useState(false)
  /** 等一下自己按下去的速度，沒有排就是 null */
  const [autoRate, setAutoRate] = useState<number | null>(null)
  /** 任務卡 */
  const cardRef = useRef<HTMLDivElement>(null)
  /** 正在播的這一次 */
  const motionRef = useRef<ReturnType<typeof startClaimCoin> | null>(null)

  useUnmount(() => motionRef.current?.stop())
  // 播完 → 畫面改由樣式維持，動畫收掉
  useUpdateEffect(() => {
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

  /** 目前這種回法的說明 */
  const note = CLAIM_COIN_REPLIES.find((item) => item.value === reply)?.note

  /** 回到可以領的樣子 */
  const reset = useMemoizedFn(() => {
    motionRef.current?.stop()
    motionRef.current = null
    setPhase("idle")
    setIsFailed(false)
    setAutoRate(null)
  })

  /** 領取：送出的同時開始變形，結果回來再播完 */
  const claim = useMemoizedFn(async (rate: number) => {
    const card = cardRef.current
    if (!card) return
    reset()
    const motion = startClaimCoin({ card, rate })
    motionRef.current = motion
    setPhase("playing")
    const isClaimed = await requestClaimCoin(reply, rate)
    if (motionRef.current !== motion) return
    setIsFailed(!isClaimed)
    const isDone = await motion.finish(isClaimed)
    if (isDone) setPhase(isClaimed ? "claimed" : "idle")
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
      desc="按下領取，按鈕兩頭往中間收成一顆圓，往上彈起來翻成金幣，再從這裡離開。按鈕是一張字烤在裡面的圖也做得到，不用請設計拆圖層。領完過一會兒會自己回到還沒領的樣子，可以再按。"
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
        <div className="claimCoinDemo-stage">
          {/* 任務卡 & 領取鈕 */}
          <TaskCard ref={cardRef} phase={phase}>
            <MotionButton
              className="taskCard-btn"
              disabled={phase === "claimed"}
              whileHover={CLAIM_COIN_BTN_HOVER}
              onClick={handleClaim}
            />
          </TaskCard>
          {/* 沒領到的提示 */}
          <span
            role="status"
            className={clsx(
              "claimCoinDemo-toast",
              isFailed && "claimCoinDemo-toast--on",
            )}
          >
            Claim failed, please try again
          </span>
        </div>
      </DemoCard.Col>
    </DemoCard>
  )
})

export default ClaimCoinDemo
