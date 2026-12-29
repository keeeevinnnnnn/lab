import DemoCard from "../DemoCard"
import EntryPhone from "./components/EntryPhone"
import type { EntryWay } from "./components/EntryWindow/plans"
import {
  ENTRY_EVENT_MS,
  ENTRY_LAG_MS,
  ENTRY_NORMAL,
  ENTRY_REOPEN_MS,
  ENTRY_TRIALS,
  type EntryPhase,
  type EntryTrial,
} from "./constants"
import styles from "./index.module.scss"
import { useMemoizedFn, useTimeout } from "ahooks"
import { memo, useRef, useState } from "react"

/** 活動入口彈窗：開窗 → 按 VIEW EVENT 進活動頁，或按關閉回首頁 */
const EventEntryDemo = memo(() => {
  /** 走到哪一步 */
  const [phase, setPhase] = useState<EntryPhase>("closed")
  /** 這一次怎麼播 */
  const [trial, setTrial] = useState(ENTRY_NORMAL)
  /** 隔多久打開窗（ms），圖還沒到齊就不開 */
  const [lagMs, setLagMs] = useState<number>()
  /** 手機畫面 */
  const phoneRef = useRef<HTMLDivElement>(null)

  useTimeout(() => setPhase("open"), phase === "closed" ? lagMs : undefined)
  // 要自己按的播法 → 時間到按下去
  useTimeout(
    () => {
      const name = trial.way === "view" ? "btn" : "close"
      phoneRef.current
        ?.querySelector<HTMLButtonElement>(`.entryWindow-${name}`)
        ?.click()
    },
    phase === "open" ? trial.pressMs : undefined,
  )
  // 活動頁停一陣子 → 回到首頁
  useTimeout(
    () => setPhase("closed"),
    phase === "event" ? ENTRY_EVENT_MS : undefined,
  )

  /** 換一種播法 → 從頭播一次 */
  const handleTrial = useMemoizedFn((next: EntryTrial) => {
    setPhase("closed")
    setTrial(next)
    setLagMs(ENTRY_LAG_MS)
  })

  /** 重播：從頭播一次 */
  const handleReplay = useMemoizedFn(() => handleTrial(ENTRY_NORMAL))

  /** 窗開始離開 */
  const handleLeave = useMemoizedFn((way: EntryWay) =>
    setPhase(way === "view" ? "viewing" : "closing"),
  )

  /** 窗整個離開 → 進活動頁或回首頁，過一陣子再打開，換使用者自己按 */
  const handleClosed = useMemoizedFn((way: EntryWay) => {
    setPhase(way === "view" ? "event" : "closed")
    setTrial((now) => ({ ...now, rate: 1, pressMs: undefined }))
    setLagMs(ENTRY_REOPEN_MS)
  })

  return (
    <DemoCard
      className={styles.eventEntryDemo}
      title="活動入口彈窗"
      desc="這次需求的新設計稿，首頁跳出來帶人進活動。標題先砸下來，UP TO ₱100,000 第一眼就看得到；這一砸把按鈕往下頂出來，也把大樓、椰子樹、女生從標題後面一層層頂起來。標題的「O」一開始是空的，最後炸彈帶著火花從畫面外掉下來補上，小豬跳一下，按鈕跟著頂一下。這裡只點火不爆炸，爆炸留給領獎的窗。"
      note={trial.note}
      onReady={handleReplay}
      onReplay={handleReplay}
      controls={ENTRY_TRIALS.map((item) => ({
        label: item.label,
        onClick: () => handleTrial(item),
      }))}
    >
      <DemoCard.Col>
        <EntryPhone
          ref={phoneRef}
          phase={phase}
          rate={trial.rate}
          onLeave={handleLeave}
          onClosed={handleClosed}
        />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default EventEntryDemo
