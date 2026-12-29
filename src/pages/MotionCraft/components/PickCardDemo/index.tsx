import useDemoVariant from "../../hooks/useDemoVariant"
import { type PlayingTracks, playTracks } from "../../tracks"
import DemoCard from "../DemoCard"
import SumMarks from "../PickSumDemo/components/SumMarks"
import { SUM_AMOUNTS } from "../PickSumDemo/constants"
import {
  buildPickClose,
  buildPickConfirm,
  buildPickOpening,
  buildPickPop,
  buildPickReveal,
  PICK_OPENING_MS,
  PICK_POP_MS,
  PICK_READY_MS,
  type PickBuild,
} from "./animations"
import PickEntry from "./components/PickEntry"
import PickPhone from "./components/PickPhone"
import PickTable from "./components/PickTable"
import {
  PICK_AUTO_MS,
  PICK_FACE_ROUNDS,
  PICK_REPLIES,
  PICK_RESET_MS,
  PICK_REWARDS,
  PICK_SLOW_RATE,
  PICK_SLOW_REPLY_MS,
  PICK_SUM_DEFAULT,
  PICK_SUM_OPTIONS,
  type PickResult,
  type PickSide,
  type PickStep,
} from "./constants"
import { buildSlam } from "./detail/plans/slam"
import styles from "./index.module.scss"
import { calmPickPlan, PICK_CLOSE_MS } from "./plans/common"
import { PICK_SUM_SETTLE_MS } from "./playSum"
import {
  useMemoizedFn,
  useTimeout,
  useUnmount,
  useUpdateLayoutEffect,
} from "ahooks"
import { noop } from "lodash"
import { memo, useRef, useState } from "react"

/** 二選一翻牌：入口窗 → 選牌窗 → 翻開看結果 */
const PickCardDemo = memo(() => {
  /** 走到哪一步 */
  const [step, setStep] = useState<PickStep>("entry")
  /** 選了哪一張 */
  const [side, setSide] = useState<PickSide | null>(null)
  /** 後端怎麼回 */
  const [result, setResult] = useState<PickResult>("win")
  /** 第幾輪，每一輪牌面不同 */
  const [round, setRound] = useState(0)
  /** 自己一步一步按下去的速度，沒有在自動播就是 null */
  const [autoRate, setAutoRate] = useState<number | null>(null)
  /** 手機畫面 */
  const phoneRef = useRef<HTMLDivElement>(null)
  /** 正在播的那幾段 */
  const motionRef = useRef<PlayingTracks[]>([])
  /** 結果站穩、可以按 CONFIRM 關窗的時刻（ms） */
  const confirmAtRef = useRef(0)
  /** 贏了之後，結算金額怎麼出場 */
  const { variant, changeVariant } = useDemoVariant(
    PICK_SUM_OPTIONS,
    PICK_SUM_DEFAULT,
  )

  useUnmount(() => stopAll())
  // 窗關掉了 → 畫面改由樣式維持，動畫收掉
  useUpdateLayoutEffect(() => {
    if (step === "closed") stopAll()
  }, [step])
  // 自動播：每一步停一下再按下去
  useTimeout(
    () => go(),
    autoRate !== null && step === "entry" ? PICK_AUTO_MS.go : undefined,
  )
  useTimeout(
    () => pick("left"),
    autoRate !== null && step === "pick" && !side
      ? PICK_AUTO_MS.pick
      : undefined,
  )
  useTimeout(
    () => confirm(autoRate ?? 1),
    autoRate !== null && step === "pick" && side
      ? PICK_AUTO_MS.confirm
      : undefined,
  )
  useTimeout(
    () => close(),
    autoRate !== null && step === "shown" ? PICK_AUTO_MS.close : undefined,
  )
  // 窗關掉過一陣子 → 回到入口窗
  useTimeout(
    () => reset("entry"),
    step === "closed" ? PICK_RESET_MS : undefined,
  )

  /** 目前這種回法 */
  const reply =
    PICK_REPLIES.find((item) => item.value === result) ?? PICK_REPLIES[0]
  /** 目前版本的說明 */
  const sumNote = PICK_SUM_OPTIONS.find((item) => item.value === variant)?.note
  /** 這一輪已經領完 */
  const isOver = step === "closed" && !!side

  /** 停掉正在播的 */
  const stopAll = useMemoizedFn(() => {
    motionRef.current.forEach((motion) => motion.stop())
    motionRef.current = []
  })

  /** 播一段 → 播完回 true，中途被停掉回 false；播完的樣子樣式接不住的才留著 */
  const play = useMemoizedFn(
    async (
      endAt: number,
      build: PickBuild,
      {
        rate = 1,
        isKept = false,
        resumeAt,
      }: { rate?: number; isKept?: boolean; resumeAt?: number } = {},
    ) => {
      const stage = phoneRef.current
      if (!stage) return false
      const motion = playTracks({
        endAt,
        rate,
        resumeAt,
        build: (track) => build(stage, track),
      })
      motionRef.current.push(motion)
      const isDone = await motion.finished
      if (isDone && !isKept) motion.stop()
      return isDone
    },
  )

  /** 重來：從入口窗，或直接從選牌那一步 */
  const reset = useMemoizedFn((next: "entry" | "pick") => {
    stopAll()
    setStep(next)
    setSide(null)
    setAutoRate(null)
    setRound((prev) => (prev + 1) % PICK_FACE_ROUNDS.length)
  })

  /** 按 GO → 換成選牌窗，介紹完才能選 */
  const go = useMemoizedFn(async () => {
    if (step !== "entry") return
    setStep("opening")
    play(PICK_OPENING_MS, buildPickOpening)
    // 倒數完就能選，射光還在淡掉
    const isReady = await play(PICK_READY_MS, noop)
    if (isReady) setStep("pick")
  })

  /** 選一張，按 CONFIRM 之前都可以換 */
  const pick = useMemoizedFn((value: PickSide) => {
    if (step !== "pick") return
    setSide(value)
    play(PICK_POP_MS, buildPickPop(value))
  })

  /** 確認選這一張 → 等結果 → 翻開；沒領到就關窗 */
  const confirm = useMemoizedFn(async (rate: number) => {
    if (step !== "pick" || !side) return
    const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const ask = { replyMs: rate < 1 ? PICK_SLOW_REPLY_MS : reply.ms, result }
    const slam = buildSlam(ask, { sumWay: variant, isCalm })
    const plan = isCalm ? calmPickPlan(slam, ask) : slam
    confirmAtRef.current = plan.confirmAt
    setStep("reveal")
    const isDone = await play(
      plan.endAt,
      (stage, track) => {
        buildPickReveal(plan, result)(stage, track)
        buildPickConfirm(plan)(stage, track)
      },
      { rate, isKept: true, resumeAt: plan.confirmAt + PICK_SUM_SETTLE_MS },
    )
    if (isDone) setStep(result === "failed" ? "closed" : "shown")
  })

  /** 關窗 */
  const close = useMemoizedFn(async () => {
    const isDone = await play(PICK_CLOSE_MS, buildPickClose, { isKept: true })
    if (isDone) setStep("closed")
  })

  /** 自己選一張 → 後面也自己來 */
  const handlePick = useMemoizedFn((value: PickSide) => {
    setAutoRate(null)
    pick(value)
  })

  /** 按 CONFIRM：還沒翻是確認選這一張，結果站穩後是關窗 */
  const handleConfirm = useMemoizedFn(() => {
    setAutoRate(null)
    if (step === "pick") return confirm(1)
    const motion = motionRef.current.at(-1)
    const now = motion?.now() ?? 0
    const isReady = result !== "failed" && now >= confirmAtRef.current
    if (!isReady || (step !== "reveal" && step !== "shown")) return
    // 金額還沒站穩 → 直接到最後的樣子再關窗
    if (now < confirmAtRef.current + PICK_SUM_SETTLE_MS) motion?.resume()
    close()
  })

  /** 按右上角關閉：還沒領就離開 */
  const handleLeave = useMemoizedFn(() => {
    setAutoRate(null)
    setSide(null)
    close()
  })

  /** 重播：從入口窗開始自己播一次 */
  const handleReplay = useMemoizedFn(() => {
    reset("entry")
    setAutoRate(1)
  })

  /** 慢放：直接從選牌那一步開始，翻牌放慢 */
  const handleSlow = useMemoizedFn(() => {
    reset("pick")
    setAutoRate(PICK_SLOW_RATE)
  })

  /** 換一種回法 → 直接從選牌那一步開始自己播 */
  const handleResultChange = useMemoizedFn((value: PickResult) => {
    reset("pick")
    setResult(value)
    setAutoRate(1)
  })

  /** 換一版 → 直接從選牌那一步開始自己播，看的是贏了 */
  const handleVariantChange = useMemoizedFn((value: string) => {
    changeVariant(value)
    handleResultChange("win")
  })

  return (
    <DemoCard
      className={styles.pickCardDemo}
      title="二選一翻牌"
      desc="按 GO 換成選牌窗，倒數三二一之後選一張牌，按 CONFIRM 翻開比大小。看完再按一次 CONFIRM 關窗，過一會兒會自己回到入口。"
      note={result === "win" ? sumNote : reply.note}
      variant={variant}
      variantOptions={PICK_SUM_OPTIONS}
      onVariantChange={handleVariantChange}
      onReplay={handleReplay}
      controls={[
        { label: "慢放翻牌", onClick: handleSlow },
        ...PICK_REPLIES.map((item) => ({
          label: item.label,
          isActive: item.value === result,
          onClick: () => handleResultChange(item.value),
        })),
      ]}
    >
      <DemoCard.Col>
        <PickPhone
          ref={phoneRef}
          isClosed={step === "closed"}
          total={isOver ? PICK_REWARDS[result] : 0}
          isFailed={isOver && result === "failed"}
        >
          {/* 入口窗 */}
          {(step === "entry" || step === "opening") && (
            <PickEntry onGo={go} onClose={handleLeave} />
          )}
          {/* 選牌窗 */}
          <PickTable
            step={step}
            side={side}
            faces={PICK_FACE_ROUNDS[round]}
            onPick={handlePick}
            onConfirm={handleConfirm}
            onClose={handleLeave}
          >
            <SumMarks amount={SUM_AMOUNTS.normal} />
          </PickTable>
        </PickPhone>
      </DemoCard.Col>
    </DemoCard>
  )
})

export default PickCardDemo
