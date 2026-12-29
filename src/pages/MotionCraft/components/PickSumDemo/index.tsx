import useDemoVariant from "../../hooks/useDemoVariant"
import { playTracks } from "../../tracks"
import DemoCard from "../DemoCard"
import { buildSumScene } from "./animations"
import SumPhone from "./components/SumPhone"
import {
  SUM_AMOUNTS,
  SUM_LOSE_NOTE,
  SUM_OPTIONS,
  SUM_OUTCOMES,
  SUM_RESULT_AT,
  SUM_SLOW_RATE,
  SUM_TAIL_MS,
  type SumOutcome,
} from "./constants"
import styles from "./index.module.scss"
import { buildSumPlan } from "./plans"
import { useMemoizedFn, useSize } from "ahooks"
import { memo, useLayoutEffect, useRef, useState } from "react"

/** 翻牌的結算金額：牌翻完之後，金額怎麼出場 */
const PickSumDemo = memo(() => {
  /** 贏了還是輸了 */
  const [outcome, setOutcome] = useState<SumOutcome>("win")
  /** 正在播的這一次，沒在播就是停在最後的樣子 */
  const [run, setRun] = useState<{ rate: number } | null>(null)
  /** 手機畫面 */
  const phoneRef = useRef<HTMLDivElement>(null)
  /** 手機畫面的大小，視窗改大小要照新的重排 */
  const size = useSize(phoneRef)
  /** 目前的做法 */
  const { variant, changeVariant } = useDemoVariant(SUM_OPTIONS, "clash")

  // 有在播 → 從頭播到完；沒在播或系統設定減少動態 → 直接是最後的樣子
  useLayoutEffect(() => {
    const stage = phoneRef.current
    if (!stage) return
    const at = SUM_RESULT_AT
    const amount = SUM_AMOUNTS.normal
    const plan = buildSumPlan({ way: variant, outcome, amount, at })
    const endAt = plan.doneAt + SUM_TAIL_MS
    const motion = playTracks({
      endAt,
      rate: run?.rate ?? 1,
      resumeAt: endAt - 1,
      build: (track) =>
        buildSumScene({ stage, plan, outcome, at, endAt, track }),
    })
    const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!run || isCalm) motion.resume()
    motion.finished.then((isDone) => {
      if (isDone) setRun(null)
    })
    return () => motion.stop()
  }, [run, variant, outcome, size?.width])

  /** 目前做法的說明 */
  const note = SUM_OPTIONS.find((item) => item.value === variant)?.note

  /** 從頭播一次 */
  const play = useMemoizedFn((rate = 1) => setRun({ rate }))

  /** 換一種做法 → 從頭播，看的是贏了 */
  const handleVariantChange = useMemoizedFn((value: string) => {
    changeVariant(value)
    setOutcome("win")
    play()
  })

  /** 換成贏了或輸了 → 從頭播 */
  const handleOutcomeChange = useMemoizedFn((value: SumOutcome) => {
    setOutcome(value)
    play()
  })

  /** 按 CONFIRM → 再看一次 */
  const handleConfirm = useMemoizedFn(() => {
    if (!run) play()
  })

  return (
    <DemoCard
      className={styles.pickSumDemo}
      title="翻牌的結算金額"
      desc="接在「二選一翻牌」的牌落定之後，只看贏了的金額怎麼出場。停下來跟設計稿一樣，不用改圖；只有第五種要改。按 CONFIRM 再看一次。"
      note={outcome === "lose" ? SUM_LOSE_NOTE : note}
      variant={variant}
      variantOptions={SUM_OPTIONS}
      onVariantChange={handleVariantChange}
      onReady={() => play()}
      onReplay={() => play()}
      controls={[
        { label: "慢放", onClick: () => play(SUM_SLOW_RATE) },
        ...SUM_OUTCOMES.map(({ value, label }) => ({
          label,
          isActive: value === outcome,
          onClick: () => handleOutcomeChange(value),
        })),
      ]}
    >
      <DemoCard.Col>
        <SumPhone
          ref={phoneRef}
          amount={SUM_AMOUNTS.normal}
          isDone={!run}
          onConfirm={handleConfirm}
        />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default PickSumDemo
