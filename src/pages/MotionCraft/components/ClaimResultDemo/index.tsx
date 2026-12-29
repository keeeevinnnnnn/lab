import useDemoVariant from "../../hooks/useDemoVariant"
import { type PlayingTracks, playTracks } from "../../tracks"
import DemoCard from "../DemoCard"
import { fadeResultWindow, isResultCalm, playResultScene } from "./animations"
import ResultPhone from "./components/ResultPhone"
import {
  getResultStampScale,
  RESULT_AUTO_CLOSE_MS,
  RESULT_MISSIONS,
  RESULT_NORMAL,
  RESULT_OPTIONS,
  RESULT_PRESS_LAG_MS,
  RESULT_RESET_MS,
  RESULT_TOAST_MS,
  RESULT_TRIALS,
  RESULT_WAIT_MAX_MS,
  type ResultPhase,
  type ResultTrial,
} from "./constants"
import styles from "./index.module.scss"
import { RESULT_WAYS } from "./plans"
import { holdResultScene, joinResultScenes } from "./plans/scenes"
import { RESULT_CLOSE, RESULT_CLOSE_MS } from "./plans/shared"
import type { ResultScene } from "./plans/types"
import {
  useMemoizedFn,
  useTimeout,
  useUnmount,
  useUpdateLayoutEffect,
} from "ahooks"
import { noop } from "lodash"
import { memo, useRef, useState } from "react"

/** 正在播的一段：畫面照哪一份時間表 & 播放控制 */
type Playing = { scene: ResultScene; motion: PlayingTracks }

/** 單張領取彈窗：按 CLAIM → 按鈕變形等結果 → 領到開結果窗、沒領到跳提示 */
const ClaimResultDemo = memo(() => {
  /** 走到哪一步 */
  const [phase, setPhase] = useState<ResultPhase>("idle")
  /** 要不要顯示沒領到的提示 */
  const [isFailed, setIsFailed] = useState(false)
  /** 這一次怎麼播 */
  const [trial, setTrial] = useState(RESULT_NORMAL)
  /** 等一下自己按下去的是第幾次，0 就是沒有要自己按 */
  const [autoCount, setAutoCount] = useState(0)
  /** 手機畫面 */
  const phoneRef = useRef<HTMLDivElement>(null)
  /** 正在播的一段 */
  const playingRef = useRef<Playing | null>(null)
  /** 假裝後端在忙的計時 */
  const replyRef = useRef<PlayingTracks | null>(null)
  /** 正在播的這一段，播多久之後點得下去（ms） */
  const tapMsRef = useRef(0)
  /** 結果窗還沒站穩就點過了，站穩後直接收 */
  const isCloseAskedRef = useRef(false)
  /** 目前的做法 */
  const { variant, changeVariant } = useDemoVariant(RESULT_OPTIONS, "coin")

  useUnmount(() => clear())
  // 回到可以領、或收完了 → 畫面改由樣式維持，動畫收掉
  useUpdateLayoutEffect(() => {
    if (phase === "idle" || phase === "claimed") clear()
  }, [phase])
  // 重播、換播法、換做法 → 先看得到原本的樣子，再自己按下去
  useTimeout(() => claim(), autoCount ? RESULT_PRESS_LAG_MS : undefined)
  // 沒有點的話，過一陣子自己收
  useTimeout(
    () => close(),
    phase === "shown" ? RESULT_AUTO_CLOSE_MS / trial.rate : undefined,
  )
  // 領完過一陣子 → 回到可以領的樣子
  useTimeout(
    () => setPhase("idle"),
    phase === "claimed" ? RESULT_RESET_MS : undefined,
  )
  useTimeout(() => setIsFailed(false), isFailed ? RESULT_TOAST_MS : undefined)

  /** 目前做法的說明 */
  const note = RESULT_OPTIONS.find((item) => item.value === variant)?.note

  /** 全部收掉 */
  const clear = useMemoizedFn(() => {
    replyRef.current?.stop()
    playingRef.current?.motion.stop()
    replyRef.current = null
    playingRef.current = null
  })

  /** 從當下的樣子接著播下一段，播完回 true，中途被收掉回 false */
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
    const motion = playResultScene(stage, scene, endAt, trial.rate)
    before?.motion.stop()
    playingRef.current = { scene, motion }
    return motion.finished
  })

  /** 正在播的這一段點得下去了沒 */
  const isTappable = () =>
    (playingRef.current?.motion.now() ?? 0) >= tapMsRef.current

  /** 領取：送出 → 等結果 → 領到就開結果窗，沒領到就回到原樣 */
  const claim = useMemoizedFn(async () => {
    const isBack = phase === "back" && isTappable()
    if (phase !== "idle" && !isBack) return
    const plan = RESULT_WAYS[variant]
    const { replyMs, isClaimed, rate } = trial
    /** 接上結果的那一刻 */
    const goAt = plan.getGoAt(replyMs)
    const isCalm = isResultCalm()
    clear()
    isCloseAskedRef.current = false
    setAutoCount(0)
    setIsFailed(false)
    setPhase("waiting")
    if (!isCalm) playNext(plan.wait(RESULT_WAIT_MAX_MS), RESULT_WAIT_MAX_MS)
    const reply = playTracks({ endAt: goAt, rate, build: noop })
    replyRef.current = reply
    if (!(await reply.finished)) return
    /** 已經等了多久 */
    const heardAt = playingRef.current?.motion.now() ?? goAt
    if (!isClaimed) {
      setIsFailed(true)
      setPhase("back")
      const { readyMs, doneMs } = plan.getFailTiming(heardAt)
      tapMsRef.current = readyMs
      if (await playNext(plan.fail(heardAt), doneMs)) setPhase("idle")
      return
    }
    setPhase("open")
    const stampFrom = getResultStampScale(RESULT_MISSIONS.small.reward)
    const { readMs, doneMs } = plan.getOpenTiming(heardAt)
    tapMsRef.current = readMs
    const opened = playNext(plan.open({ heardAt, stampFrom }), doneMs)
    if (phoneRef.current && isCalm) fadeResultWindow(phoneRef.current)
    if (!(await opened)) return
    if (isCloseAskedRef.current) return leave()
    setPhase("shown")
  })

  /** 結果窗離開 → 那一張已經領走 */
  const leave = useMemoizedFn(async () => {
    setPhase("leaving")
    if (await playNext(RESULT_CLOSE, RESULT_CLOSE_MS)) setPhase("claimed")
  })

  /** 點結果窗：站穩了就收；金額出來了但還沒站穩，先記著 */
  const close = useMemoizedFn(() => {
    if (phase === "shown") leave()
    if (phase === "open" && isTappable()) isCloseAskedRef.current = true
  })

  /** 換一種播法 → 回到原本的樣子 → 自己按一次 */
  const handleTrial = useMemoizedFn((value: ResultTrial) => {
    clear()
    setPhase("idle")
    setIsFailed(false)
    setTrial(value)
    setAutoCount((count) => count + 1)
  })

  /** 自己按領取 */
  const handleClaim = useMemoizedFn(() => {
    setAutoCount(0)
    claim()
  })

  /** 換一種做法 → 從頭播 */
  const handleVariantChange = useMemoizedFn((value: string) => {
    changeVariant(value)
    handleTrial(RESULT_NORMAL)
  })

  return (
    <DemoCard
      className={styles.claimResultDemo}
      title="單張領取彈窗"
      desc="任務卡按 CLAIM，按鈕先變成別的東西等結果。領到就從它開出結果彈窗，沒領到就變回按鈕並跳提示。金額出現後就能點任一處，彈窗一站穩馬上收，不點 2.5 秒後自己收。"
      note={note}
      variant={variant}
      variantOptions={RESULT_OPTIONS}
      onVariantChange={handleVariantChange}
      onReplay={() => handleTrial(RESULT_NORMAL)}
      controls={RESULT_TRIALS.map((item) => ({
        label: item.label,
        onClick: () => handleTrial(item),
      }))}
    >
      <DemoCard.Col>
        <ResultPhone
          ref={phoneRef}
          mission={RESULT_MISSIONS.small}
          phase={phase}
          isFailed={isFailed}
          onClaim={handleClaim}
          onClose={close}
        />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default ClaimResultDemo
