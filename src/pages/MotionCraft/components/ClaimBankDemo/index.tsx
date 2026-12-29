import { type PlayingTracks, playTracks } from "../../tracks"
import DemoCard from "../DemoCard"
import { playClaimPage } from "./animations"
import { isClaimCalm } from "./components/ClaimAllWindow/animations"
import ClaimPhone from "./components/ClaimPhone"
import {
  CLAIM_BANK_COUNTS,
  CLAIM_BANK_EARLY_MS,
  CLAIM_BANK_LAG_MS,
  CLAIM_BANK_NORMAL,
  CLAIM_BANK_RESET_MS,
  CLAIM_BANK_TOAST_MS,
  CLAIM_BANK_TRIALS,
  type ClaimBankCount,
  type ClaimBankPhase,
  type ClaimBankTrial,
  getClaimPageCards,
  getClaimRewards,
} from "./constants"
import styles from "./index.module.scss"
import { buildPageWait, CLAIM_PAGE_LEAVE, type ClaimPagePlan } from "./plans"
import {
  useDebounceEffect,
  useMemoizedFn,
  useTimeout,
  useUnmount,
  useUpdateLayoutEffect,
} from "ahooks"
import { noop } from "lodash"
import { memo, useMemo, useRef, useState } from "react"

/** 一鍵領取投進小豬：按領取全部 → 開窗一關一關加 → 按 Confirm 入帳 */
const ClaimBankDemo = memo(() => {
  /** 走到哪一步 */
  const [phase, setPhase] = useState<ClaimBankPhase>("idle")
  /** 窗還在不在畫面上，關窗後看板還要動一下 */
  const [isOpen, setIsOpen] = useState(false)
  /** 一次領幾關 */
  const [current, setCurrent] = useState<ClaimBankCount>("max")
  /** 這一次怎麼播 & 領取全部是不是自動按 */
  const [run, setRun] = useState({ trial: CLAIM_BANK_NORMAL, isAuto: false })
  /** 要不要顯示沒領到的提示 */
  const [isFailed, setIsFailed] = useState(false)
  /** 手機畫面 */
  const phoneRef = useRef<HTMLDivElement>(null)
  /** 這一輪播過的每一段 */
  const motionsRef = useRef<PlayingTracks[]>([])

  useUnmount(() => clear())
  // 領完 → 畫面改由樣式維持，動畫收掉
  useUpdateLayoutEffect(() => {
    if (phase === "claimed") clear()
  }, [phase])
  // 自動播只按領取全部，Confirm 留給使用者；每按一次重播都重新數
  useDebounceEffect(
    () => {
      if (run.isAuto && phase === "idle") claim(run.trial)
    },
    [run, phase],
    { wait: CLAIM_BANK_LAG_MS },
  )
  // 領完過一陣子 → 回到可以領的樣子
  useTimeout(
    () => reset(),
    phase === "claimed" ? CLAIM_BANK_RESET_MS : undefined,
  )
  useTimeout(
    () => setIsFailed(false),
    isFailed ? CLAIM_BANK_TOAST_MS : undefined,
  )

  /** 目前領到哪幾關 */
  const { levels, note } =
    CLAIM_BANK_COUNTS.find((item) => item.value === current) ??
    CLAIM_BANK_COUNTS[0]
  /** 每一關各領多少 */
  const rewards = useMemo(() => getClaimRewards(levels), [levels])
  /** 露出來的任務卡 */
  const cards = useMemo(() => getClaimPageCards(levels), [levels])

  /** 收掉這一輪播過的每一段 */
  const clear = useMemoizedFn(() => {
    motionsRef.current.forEach((motion) => motion.stop())
    motionsRef.current = []
  })

  /** 活動頁播一段；減少動態時不播過程 */
  const playPage = useMemoizedFn((plan: ClaimPagePlan, rate: number) => {
    if (phoneRef.current && !isClaimCalm())
      motionsRef.current.push(playClaimPage(plan, phoneRef.current, rate))
  })

  /** 數到 ms 那一刻回 true，中途重來就回 false */
  const wait = useMemoizedFn((ms: number, rate: number) => {
    const timer = playTracks({ endAt: ms, rate, build: noop })
    motionsRef.current.push(timer)
    return timer.finished
  })

  /** 回到可以領的樣子 */
  const reset = useMemoizedFn(() => {
    clear()
    setPhase("idle")
    setIsOpen(false)
    setIsFailed(false)
    setRun({ trial: CLAIM_BANK_NORMAL, isAuto: false })
  })

  /** 領取全部：送出 → 領到就開窗；沒領到就跳提示 */
  const claim = useMemoizedFn(async (trial: ClaimBankTrial) => {
    if (phase !== "idle") return
    const { rate, replyMs, isClaimed, isEarly } = trial
    const count = cards.filter((card) => card.isClaimable).length
    const plan = buildPageWait(replyMs, isClaimed, count)
    clear()
    setIsFailed(false)
    setPhase("waiting")
    playPage(plan, rate)
    if (!(await wait(plan.goAt, rate))) return
    if (!isClaimed) {
      setRun({ trial, isAuto: false })
      setIsFailed(true)
      setPhase("idle")
      return
    }
    setIsOpen(true)
    setPhase("open")
    if (!isEarly || !(await wait(CLAIM_BANK_EARLY_MS, rate))) return
    phoneRef.current
      ?.querySelector<HTMLButtonElement>(".claimAllWindow-btn")
      ?.click()
  })

  /** 窗開始離開 → 任務卡與看板換成已領，錢入帳 */
  const handleLeave = useMemoizedFn(async () => {
    const { rate } = run.trial
    // 減少動態沒有過程可播，窗後面直接換成已領
    if (isClaimCalm()) return setPhase("claimed")
    setPhase("leaving")
    playPage(CLAIM_PAGE_LEAVE, rate)
    if (await wait(CLAIM_PAGE_LEAVE.endAt, rate)) setPhase("claimed")
  })

  /** 窗整個離開畫面 */
  const handleClosed = useMemoizedFn(() => setIsOpen(false))

  /** 自己按領取全部 → 後面也自己來 */
  const handleClaim = useMemoizedFn(() => {
    setRun({ trial: CLAIM_BANK_NORMAL, isAuto: false })
    claim(CLAIM_BANK_NORMAL)
  })

  /** 換一種播法 → 從頭自己播一次 */
  const handleTrial = useMemoizedFn((trial: ClaimBankTrial) => {
    reset()
    setRun({ trial, isAuto: true })
  })

  /** 重播：從頭自己播一次 */
  const handleReplay = useMemoizedFn(() => handleTrial(CLAIM_BANK_NORMAL))

  /** 換關數 → 從頭自己播一次 */
  const handleCountChange = useMemoizedFn((value: ClaimBankCount) => {
    setCurrent(value)
    handleTrial(CLAIM_BANK_NORMAL)
  })

  return (
    <DemoCard
      className={styles.claimBankDemo}
      title="一鍵領取投進小豬"
      desc="這次需求的新設計稿。領到才開窗，窗裡先只有小豬：等級牌停在上面換號碼，一關掉一枚金幣進去，金額跟著往上加，小豬越吃越胖；最後一關牌自己跳進去，把整張海報從小豬背後炸出來，停下來就是設計稿的樣子。按 Confirm 整個窗往上離開，露出來的任務卡都已經領完，錢進看板。"
      note={run.trial.note ?? note}
      onReplay={handleReplay}
      controls={[
        ...CLAIM_BANK_TRIALS.map((trial) => ({
          label: trial.label,
          onClick: () => handleTrial(trial),
        })),
        ...CLAIM_BANK_COUNTS.map((item) => ({
          label: item.label,
          isActive: item.value === current,
          onClick: () => handleCountChange(item.value),
        })),
      ]}
    >
      <DemoCard.Col>
        <ClaimPhone
          ref={phoneRef}
          cards={cards}
          rewards={rewards}
          phase={phase}
          isOpen={isOpen}
          isFailed={isFailed}
          rate={run.trial.rate}
          onClaim={handleClaim}
          onLeave={handleLeave}
          onClosed={handleClosed}
        />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default ClaimBankDemo
