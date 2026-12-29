import useDemoVariant from "../../hooks/useDemoVariant"
import { type PlayingTracks, playTracks } from "../../tracks"
import {
  CLAIM_COIN_ALL,
  CLAIM_COIN_MISSIONS,
  type ClaimCoinPhase,
} from "../ClaimCoinDemo/constants"
import { buildLandingScene, FLIGHT_LAND_MS } from "../ClaimCoinDemo/landing"
import DemoCard from "../DemoCard"
import { buildCoinScene } from "./animations"
import FlightPhone from "./components/FlightPhone"
import {
  COIN_FLIGHT_ASK,
  COIN_FLIGHT_CARD_TOPS,
  COIN_FLIGHT_NEXT_MS,
  COIN_FLIGHT_OPTIONS,
  COIN_FLIGHT_PRESS_MS,
  COIN_FLIGHT_RESET_MS,
  COIN_FLIGHT_SLOW_RATE,
} from "./constants"
import { buildFlightPlan, FLIGHT_WAYS } from "./flights"
import styles from "./index.module.scss"
import {
  useMemoizedFn,
  useTimeout,
  useUnmount,
  useUpdateLayoutEffect,
} from "ahooks"
import { noop } from "lodash"
import { memo, useRef, useState } from "react"

/** 三張都還沒領 */
const IDLE_PHASES = COIN_FLIGHT_CARD_TOPS.map((): ClaimCoinPhase => "idle")
/** 看板還沒入帳 */
const EMPTY_BOARD = { from: 0, to: 0 }
/** 最下面那張卡 */
const LAST_CARD = COIN_FLIGHT_CARD_TOPS.length - 1

/** 金幣飛進看板：看板 & 三張任務卡 */
const CoinFlightDemo = memo(() => {
  /** 三張任務卡各在哪個階段，由上到下 */
  const [phases, setPhases] = useState(IDLE_PHASES)
  /** 看板的金額從多少到多少 */
  const [board, setBoard] = useState(EMPTY_BOARD)
  /** 看板上還能領的金額 */
  const [unclaimed, setUnclaimed] = useState(CLAIM_COIN_ALL)
  /** 手機畫面 */
  const phoneRef = useRef<HTMLDivElement>(null)
  /** 播放速度 */
  const rateRef = useRef(1)
  /** 每一張卡正在播的那一次 */
  const coinsRef = useRef<PlayingTracks[]>([])
  /** 數到起飛與入帳那一刻的計時 */
  const clocksRef = useRef<PlayingTracks[]>([])
  /** 看板正在播的那一次 */
  const boardRef = useRef<PlayingTracks | null>(null)
  /** 排好等一下要按的 */
  const pressesRef = useRef<number[]>([])
  /** 目前的飛法 */
  const { variant, changeVariant } = useDemoVariant(COIN_FLIGHT_OPTIONS, "dash")

  useUnmount(() => stopAll())
  // 播完 → 畫面改由樣式維持，動畫收掉
  useUpdateLayoutEffect(
    () =>
      phases.forEach((phase, card) => {
        if (phase !== "playing") coinsRef.current[card]?.stop()
      }),
    [phases],
  )
  // 入帳 → 看板接著動
  useUpdateLayoutEffect(() => {
    const stage = phoneRef.current
    boardRef.current?.stop()
    if (!stage || board.from === board.to) return
    const endAt = FLIGHT_LAND_MS + 1
    const { hit } = FLIGHT_WAYS[variant]
    boardRef.current = playTracks({
      endAt,
      rate: rateRef.current,
      build: (track) => buildLandingScene({ stage, hit, at: 1, endAt, track }),
    })
  }, [board])
  // 三張都領完過一陣子 → 回到可以領的樣子
  useTimeout(
    () => reset(),
    phases.every((phase) => phase === "claimed")
      ? COIN_FLIGHT_RESET_MS
      : undefined,
  )

  /** 目前飛法的說明 */
  const note = COIN_FLIGHT_OPTIONS.find((item) => item.value === variant)?.note

  /** 停掉正在播的與排好的 */
  const stopAll = useMemoizedFn(() => {
    pressesRef.current.forEach((timer) => window.clearTimeout(timer))
    ;[...coinsRef.current, ...clocksRef.current].forEach((motion) =>
      motion?.stop(),
    )
    boardRef.current?.stop()
    pressesRef.current = []
    coinsRef.current = []
    clocksRef.current = []
  })

  /** 回到可以領的樣子 */
  const reset = useMemoizedFn(() => {
    stopAll()
    setPhases(IDLE_PHASES)
    setBoard(EMPTY_BOARD)
    setUnclaimed(CLAIM_COIN_ALL)
  })

  /** 換某一張卡的階段 */
  const changePhase = useMemoizedFn((card: number, phase: ClaimCoinPhase) =>
    setPhases((prev) => prev.map((item, at) => (at === card ? phase : item))),
  )

  /** 看板入帳一次；減少動態時直接換成新的數 */
  const land = useMemoizedFn((reward: number, isCalm: boolean) =>
    setBoard(({ to }) => {
      const next = to + reward
      return { from: isCalm ? next : to, to: next }
    }),
  )

  /** 領某一張卡 */
  const claim = useMemoizedFn(async (card: number) => {
    const element = phoneRef.current?.querySelector<HTMLElement>(
      `[data-card="${card}"]`,
    )
    if (!element || phases[card] !== "idle") return
    const { reward } = CLAIM_COIN_MISSIONS[card]
    /** 錢離開待領金額 */
    const leave = () => setUnclaimed((prev) => prev - reward)
    changePhase(card, "playing")
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const timer = window.setTimeout(() => {
        changePhase(card, "claimed")
        leave()
        land(reward, true)
      }, COIN_FLIGHT_ASK.replyMs)
      pressesRef.current.push(timer)
      return
    }
    const rate = rateRef.current
    const plan = buildFlightPlan({ way: variant, card, total: "small" })
    const coin = playTracks({
      endAt: plan.endAt,
      rate,
      build: (track) => buildCoinScene(element, plan, track),
    })
    const leaving = playTracks({ endAt: plan.leaveAt, rate, build: noop })
    const landing = playTracks({ endAt: plan.doneAt, rate, build: noop })
    coinsRef.current[card] = coin
    clocksRef.current.push(leaving, landing)
    if (await leaving.finished) leave()
    if (await landing.finished) land(reward, false)
    if (await coin.finished) changePhase(card, "claimed")
  })

  /** 回到可以領的樣子 → 照順序自己按下去 */
  const autoClaim = useMemoizedFn((cards: number[], rate: number) => {
    reset()
    rateRef.current = rate
    pressesRef.current = cards.map((card, index) =>
      window.setTimeout(
        () => claim(card),
        COIN_FLIGHT_PRESS_MS + (COIN_FLIGHT_NEXT_MS * index) / rate,
      ),
    )
  })

  /** 自己按某一張 */
  const handleClaim = useMemoizedFn((card: number) => {
    rateRef.current = 1
    claim(card)
  })
  /** 重播：領最下面那張 */
  const handleReplay = useMemoizedFn(() => autoClaim([LAST_CARD], 1))
  /** 慢放：領最下面那張，整段放慢 */
  const handleSlow = useMemoizedFn(() =>
    autoClaim([LAST_CARD], COIN_FLIGHT_SLOW_RATE),
  )
  /** 連領三張：由下往上 */
  const handleAll = useMemoizedFn(() =>
    autoClaim(COIN_FLIGHT_CARD_TOPS.map((_, card) => card).reverse(), 1),
  )
  /** 換一種飛法 → 領最下面那張 */
  const handleVariantChange = useMemoizedFn((value: string) => {
    changeVariant(value)
    autoClaim([LAST_CARD], 1)
  })

  return (
    <DemoCard
      className={styles.coinFlightDemo}
      title="金幣飛進看板"
      desc="接在「領取鈕變金幣」的空中分開後面，只比金幣怎麼飛進看板。三張卡都能按，離看板有近有遠，也可以連著按，看幾枚金幣一起飛。"
      note={note}
      variant={variant}
      variantOptions={COIN_FLIGHT_OPTIONS}
      onVariantChange={handleVariantChange}
      onReplay={handleReplay}
      controls={[
        { label: "慢放", onClick: handleSlow },
        { label: "連領三張", onClick: handleAll },
      ]}
    >
      <DemoCard.Col>
        <FlightPhone
          ref={phoneRef}
          from={board.from}
          to={board.to}
          unclaimed={[unclaimed, unclaimed]}
          phases={phases}
          onClaim={handleClaim}
        />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default CoinFlightDemo
