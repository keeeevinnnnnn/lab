import useDemoVariant from "../../hooks/useDemoVariant"
import { type PlayingTracks, playTracks } from "../../tracks"
import { isClaimCalm } from "../ClaimBankDemo/components/ClaimAllWindow/animations"
import { getClaimRewards } from "../ClaimBankDemo/constants"
import {
  holdResultScene,
  joinResultScenes,
} from "../ClaimResultDemo/plans/scenes"
import { REOPEN_READY_MS } from "../ClaimResultDemo/plans/shared"
import type { ResultScene } from "../ClaimResultDemo/plans/types"
import DemoCard from "../DemoCard"
import {
  fadeFeaturedMask,
  playFeaturedLeave,
  playFeaturedScene,
} from "./animations"
import FeaturedPhone from "./components/FeaturedPhone"
import {
  FEATURED_COUNTS,
  FEATURED_EARLY_MS,
  FEATURED_NORMAL,
  FEATURED_OPTIONS,
  FEATURED_PRESS_LAG_MS,
  FEATURED_RESET_MS,
  FEATURED_TOAST_MS,
  FEATURED_TRIALS,
  FEATURED_WAIT_MAX_MS,
  type FeaturedCount,
  type FeaturedPhase,
  type FeaturedTrial,
  getFeaturedCards,
} from "./constants"
import styles from "./index.module.scss"
import { FEATURED_WAYS } from "./plans"
import {
  buildFeaturedLeave,
  FEATURED_HIDE_COIN,
  FEATURED_HIDE_COIN_MS,
  FEATURED_LEAVE_MS,
  FEATURED_OPEN_MS,
} from "./plans/shared"
import {
  useMemoizedFn,
  useTimeout,
  useUnmount,
  useUpdateLayoutEffect,
} from "ahooks"
import { noop } from "lodash"
import { memo, useMemo, useRef, useState } from "react"

/** 變形中的領取鈕正在播的一段：照哪一份時間表 & 播放控制 */
type Playing = { scene: ResultScene; motion: PlayingTracks }

/** 大精選一鍵領取：按領取全部 → 等結果 → 領到就開窗、沒領到就跳提示 */
const ClaimFeaturedDemo = memo(() => {
  /** 走到哪一步 */
  const [phase, setPhase] = useState<FeaturedPhase>("idle")
  /** 窗還在不在畫面上，窗離開後卡片列還要動一下 */
  const [isOpen, setIsOpen] = useState(false)
  /** 要不要顯示沒領到的提示 */
  const [isFailed, setIsFailed] = useState(false)
  /** 一次領幾關 */
  const [count, setCount] = useState<FeaturedCount>("three")
  /** 這一次怎麼播 */
  const [trial, setTrial] = useState(FEATURED_NORMAL)
  /** 等一下自己按下去的是第幾次，0 就是沒有要自己按 */
  const [autoCount, setAutoCount] = useState(0)
  /** 手機畫面 */
  const phoneRef = useRef<HTMLDivElement>(null)
  /** 變形中的領取鈕正在播的一段 */
  const playingRef = useRef<Playing | null>(null)
  /** 計時與收窗，這一輪用過的每一個 */
  const othersRef = useRef<PlayingTracks[]>([])
  /** 沒領到之後，播多久才可以再按（ms） */
  const readyMsRef = useRef(0)
  /** 按鈕打開到一半就按了，等可以按的那一刻再開始 */
  const isRetryRef = useRef(false)
  /** 目前的做法 */
  const { variant, changeVariant } = useDemoVariant(FEATURED_OPTIONS, "mini")

  useUnmount(() => clear())
  // 回到可以領、或收完了 → 畫面改由樣式維持，動畫收掉
  useUpdateLayoutEffect(() => {
    if (phase === "idle" || phase === "claimed") clear()
  }, [phase])
  // 窗畫出來、開始播的同一刻 → 變形中的領取鈕接著播，兩邊才對得上
  useUpdateLayoutEffect(() => {
    if (!isOpen) return
    const heardAt = playingRef.current?.motion.now() ?? 0
    playNext(FEATURED_WAYS[variant].open(heardAt), FEATURED_OPEN_MS)
    if (phoneRef.current && isClaimCalm())
      fadeFeaturedMask(phoneRef.current, true)
  }, [isOpen])
  // 重播、換播法、換做法 → 先看得到原本的樣子，再自己按下去
  useTimeout(() => claim(), autoCount ? FEATURED_PRESS_LAG_MS : undefined)
  // 領完過一陣子 → 回到可以領的樣子
  useTimeout(
    () => setPhase("idle"),
    phase === "claimed" ? FEATURED_RESET_MS : undefined,
  )
  useTimeout(() => setIsFailed(false), isFailed ? FEATURED_TOAST_MS : undefined)

  /** 領哪幾關 */
  const { levels } =
    FEATURED_COUNTS.find((item) => item.value === count) ?? FEATURED_COUNTS[0]
  /** 每一關各領多少 */
  const rewards = useMemo(() => getClaimRewards(levels), [levels])
  /** 目前做法的說明 */
  const note = FEATURED_OPTIONS.find((item) => item.value === variant)?.note

  /** 全部收掉 */
  const clear = useMemoizedFn(() => {
    playingRef.current?.motion.stop()
    playingRef.current = null
    othersRef.current.forEach((motion) => motion.stop())
    othersRef.current = []
  })

  /** 變形中的領取鈕從當下的樣子接著播下一段，播完回 true，中途被收掉回 false */
  const playNext = useMemoizedFn((next: ResultScene, endAt: number) => {
    const stage = phoneRef.current
    if (!stage) return Promise.resolve(false)
    const before = playingRef.current
    const scene = before
      ? joinResultScenes(
          holdResultScene(before.scene, before.motion.now()),
          next,
          0,
        )
      : next
    const motion = playFeaturedScene({
      stage,
      scene,
      endAt,
      rate: trial.rate,
      isCalm: isClaimCalm(),
    })
    before?.motion.stop()
    playingRef.current = { scene, motion }
    return motion.finished
  })

  /** 數到 ms 那一刻回 true，中途重來就回 false */
  const wait = useMemoizedFn((ms: number) => {
    const timer = playTracks({ endAt: ms, rate: trial.rate, build: noop })
    othersRef.current.push(timer)
    return timer.finished
  })

  /** 領取全部：送出 → 等結果 → 領到就開窗，沒領到就回到原樣 */
  const claim = useMemoizedFn(async (): Promise<void> => {
    if (phase !== "idle" && phase !== "back") return
    /** 還差多久才可以再按 */
    const leftMs =
      phase === "back"
        ? readyMsRef.current - (playingRef.current?.motion.now() ?? 0)
        : 0
    if (leftMs > 0) {
      isRetryRef.current = leftMs <= REOPEN_READY_MS
      return
    }
    const plan = FEATURED_WAYS[variant]
    const { replyMs, isClaimed, isEarly } = trial
    /** 接上結果的那一刻 */
    const goAt = plan.getGoAt(replyMs, isClaimed)
    const isCalm = isClaimCalm()
    clear()
    setAutoCount(0)
    setIsFailed(false)
    setPhase("waiting")
    if (!isCalm) playNext(plan.wait(FEATURED_WAIT_MAX_MS), FEATURED_WAIT_MAX_MS)
    if (!(await wait(goAt))) return
    if (!isClaimed) {
      /** 已經等了多久 */
      const heardAt = playingRef.current?.motion.now() ?? goAt
      const { readyMs, doneMs } = plan.getFailTiming(heardAt)
      readyMsRef.current = readyMs
      isRetryRef.current = false
      setIsFailed(true)
      setPhase("back")
      const returning = playNext(plan.fail(heardAt), doneMs)
      if ((await wait(readyMs)) && isRetryRef.current) {
        readyMsRef.current = 0
        return claim()
      }
      if (await returning) setPhase("idle")
      return
    }
    setPhase("open")
    setIsOpen(true)
    if (!isEarly || !(await wait(FEATURED_EARLY_MS))) return
    phoneRef.current
      ?.querySelector<HTMLButtonElement>(".claimAllWindow-btn")
      ?.click()
  })

  /** 窗開始離開 → 領完的卡沉下去，後面的補上來 */
  const handleLeave = useMemoizedFn(async () => {
    const stage = phoneRef.current
    if (!stage) return
    // 減少動態沒有過程可播，窗後面直接換成領完的樣子
    if (isClaimCalm()) {
      fadeFeaturedMask(stage, false)
      return setPhase("claimed")
    }
    setPhase("leaving")
    playNext(FEATURED_HIDE_COIN, FEATURED_HIDE_COIN_MS)
    const leaving = playFeaturedLeave({
      stage,
      scene: buildFeaturedLeave(getFeaturedCards(levels).isAllDone),
      endAt: FEATURED_LEAVE_MS,
      rate: trial.rate,
    })
    othersRef.current.push(leaving)
    if (await leaving.finished) setPhase("claimed")
  })

  /** 窗整個離開畫面 */
  const handleClosed = useMemoizedFn(() => setIsOpen(false))

  /** 換一種播法 → 回到原本的樣子 → 自己按一次 */
  const handleTrial = useMemoizedFn((value: FeaturedTrial) => {
    clear()
    setPhase("idle")
    setIsOpen(false)
    setIsFailed(false)
    setTrial(value)
    setAutoCount((prev) => prev + 1)
  })

  /** 自己按領取全部 */
  const handleClaim = useMemoizedFn(() => {
    setAutoCount(0)
    claim()
  })

  /** 換一種做法 → 從頭播 */
  const handleVariantChange = useMemoizedFn((value: string) => {
    changeVariant(value)
    handleTrial(FEATURED_NORMAL)
  })

  /** 換關數 → 從頭播 */
  const handleCountChange = useMemoizedFn((value: FeaturedCount) => {
    setCount(value)
    handleTrial(FEATURED_NORMAL)
  })

  return (
    <DemoCard
      className={styles.claimFeaturedDemo}
      title="大精選一鍵領取"
      desc="大精選裡按 Claim All。按鈕先縮成小鈕，三個點輪流跳著等結果；領到時小豬從下面冒出來，把小鈕頂上去翻成第一關的等級牌，後面接一鍵領取的窗。按 Confirm 窗往上離開，領完的卡沉下去，後面的補上來。"
      note={trial.note ?? note}
      variant={variant}
      variantOptions={FEATURED_OPTIONS}
      onVariantChange={handleVariantChange}
      onReplay={() => handleTrial(FEATURED_NORMAL)}
      controls={[
        ...FEATURED_TRIALS.map((item) => ({
          label: item.label,
          onClick: () => handleTrial(item),
        })),
        ...FEATURED_COUNTS.map((item) => ({
          label: item.label,
          isActive: item.value === count,
          onClick: () => handleCountChange(item.value),
        })),
      ]}
    >
      <DemoCard.Col>
        <FeaturedPhone
          ref={phoneRef}
          rewards={rewards}
          isCarried={FEATURED_WAYS[variant].isCarried}
          phase={phase}
          isOpen={isOpen}
          isFailed={isFailed}
          rate={trial.rate}
          onClaim={handleClaim}
          onLeave={handleLeave}
          onClosed={handleClosed}
        />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default ClaimFeaturedDemo
