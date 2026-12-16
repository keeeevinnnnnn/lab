import {
  createChainScheduler,
  LIST_CHAIN_VIEWPORT,
  LIST_DEMO_VARIANTS,
  LIST_RECIPES,
  LIST_VIEWPORT,
  type ListItemCustom,
} from "../../animations"
import {
  CHRISTMAS_BOARD_INITIAL,
  CHRISTMAS_CYCLE,
  CHRISTMAS_MISSIONS,
  CYCLE_BET_STEP,
  type ChristmasMission,
  type MissionButtonStatus,
} from "../../constants"
import DemoCard from "../DemoCard"
import GiftOpenModal, { type RevealRects } from "../Dialog/GiftOpenModal"
import {
  BOARD_ROLL_TRANSITION,
  buildRewardFlightAnim,
  type CandyBarCustom,
  CANDY_FILL_VARIANTS,
  CANDY_STRIPES_VARIANTS,
  MISSION_DEAL_CARD,
  type RewardFlight,
} from "./animations"
import CycleMission from "./components/CycleMission"
import RewardBoard from "./components/RewardBoard"
import { BOARD_PUNCH_KEYFRAMES } from "./components/RewardBoard/animations"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { formatThousand } from "@/utils/tool"
import NiceModal from "@ebay/nice-modal-react"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  type MotionProps,
  type ResolvedValues,
} from "framer-motion"
import { memo, useRef, useState } from "react"

/** 按鈕文案 */
const BUTTON_LABEL: Record<MissionButtonStatus, string> = {
  claim: "CLAIM",
  progress: "Bet",
  claimed: "CLAIMED",
}

/** 開箱彈窗關閉後回報：彩金、PAROL 數、彈窗裡兩顆 chip 的位置（揭曉前就關或量不到為 null） */
type ClaimedPayload = {
  cash: number
  parol: number
  rects: RevealRects | null
}

type MissionCardProps = ChristmasMission & {
  /** 列序與排隊器 */
  custom: ListItemCustom
  /** 首屏之後的卡自己滾到才觸發 */
  chainTrigger?: MotionProps
  /** 疊在上一張底下的層級 */
  zIndex: number
  /** 開箱彈窗關閉 → 回報給面板入帳 */
  onClaimed: (payload: ClaimedPayload) => void
}

/** 任務卡：等級 & 任務名 & 獎勵 → 完成次數 & 進度 → 棒棒糖條 → 按鈕 */
const MissionCard = memo(
  ({
    level,
    title,
    isTopUp,
    timesCompleted,
    current,
    target,
    cash,
    parol,
    buttonStatus,
    custom,
    chainTrigger,
    zIndex,
    onClaimed,
  }: MissionCardProps) => {
    /** 進度百分比 */
    const percent = Math.min(100, (current / target) * 100)
    /** 棒棒糖條的 custom */
    const barCustom: CandyBarCustom = { ...custom, percent }
    /** 當前值跟著條走 */
    const amount = useMotionValue(0)
    const amountText = useTransform(amount, (v) =>
      formatThousand(Math.round(v), 0),
    )

    /** 條每幀的位移 → 換算成當前值 */
    const handleFillUpdate = useMemoizedFn((latest: ResolvedValues) => {
      const x = parseFloat(String(latest.x))
      if (Number.isNaN(x)) return
      amount.set((target * (100 + x)) / 100)
    })

    /** 這次會話裡已領取 */
    const [claimed, setClaimed] = useState(false)
    /** 開箱彈窗開著 */
    const [opening, setOpening] = useState(false)
    /** 按鈕狀態：領過就是已領取，否則照資料 */
    const status: MissionButtonStatus = claimed ? "claimed" : buttonStatus

    /** 彈窗揭曉完回報的 chip 位置，關窗後拿來起飛 */
    const rectsRef = useRef<RevealRects | null>(null)

    /** 點 CLAIM → 開箱彈窗 → 關閉後卡片轉已領取、回報面板入帳 */
    const handleClaim = useMemoizedFn(async () => {
      if (status !== "claim" || opening) return
      setOpening(true)
      rectsRef.current = null
      await NiceModal.show(GiftOpenModal, {
        cash,
        parol,
        onRevealed: (rects: RevealRects) => {
          rectsRef.current = rects
        },
      })
      setOpening(false)
      setClaimed(true)
      onClaimed({ cash, parol, rects: rectsRef.current })
    })

    return (
      <motion.li
        className={clsx(
          "missionListDemo-card",
          `missionListDemo-card--${isTopUp ? "topUp" : "bet"}`,
          status === "claimed" && "missionListDemo-card--claimed",
        )}
        style={{ zIndex }}
        custom={custom}
        variants={MISSION_DEAL_CARD}
        {...chainTrigger}
      >
        {/* 等級 & 任務名 & 獎勵 */}
        <div className="missionListDemo-head">
          <span className="missionListDemo-level">LV {level}</span>
          <span className="missionListDemo-title">{title}</span>
          <span className="missionListDemo-rewards">
            <span className="missionListDemo-cash">₱{cash}</span>
            <span className="missionListDemo-parol">🏮 ×{parol}</span>
          </span>
        </div>
        {/* 完成次數 & 當前 / 目標 */}
        <div className="missionListDemo-meta">
          <span>Times Completed: {timesCompleted}</span>
          <span className="missionListDemo-amount">
            <motion.span>{amountText}</motion.span> /{" "}
            {formatThousand(target, 0)}
          </span>
        </div>
        {/* 底列：棒棒糖條 → 按鈕 */}
        <div className="missionListDemo-bottom">
          {/* 軌道 → 填充 → 條紋 & 高光 */}
          <div className="missionListDemo-track">
            <motion.div
              className="missionListDemo-fill"
              custom={barCustom}
              variants={CANDY_FILL_VARIANTS}
              onUpdate={handleFillUpdate}
            >
              <motion.span
                className="missionListDemo-stripes"
                custom={barCustom}
                variants={CANDY_STRIPES_VARIANTS}
              />
              <span className="missionListDemo-gloss" />
            </motion.div>
          </div>
          <MotionButton
            className={clsx(
              "missionListDemo-btn",
              `missionListDemo-btn--${status}`,
              opening && "missionListDemo-btn--busy",
            )}
            onClick={handleClaim}
          >
            {BUTTON_LABEL[status]}
          </MotionButton>
        </div>
      </motion.li>
    )
  },
)

type MissionListProps = {
  /** 任一張卡領完 → 回報給面板入帳 */
  onClaimed: (payload: ClaimedPayload) => void
}

/** 任務列表：疊牌攤開進場，每張卡落定後棒棒糖條才長 */
const MissionList = memo(({ onClaimed }: MissionListProps) => {
  /** 接續段排隊器，列表重掛載就換一個 */
  const [chain] = useState(createChainScheduler)
  /** 牌疊張數 */
  const stackDepth = LIST_RECIPES.deal.stackDepth

  return (
    <motion.ul
      className="missionListDemo-list"
      variants={LIST_DEMO_VARIANTS}
      initial="enter"
      whileInView="settled"
      viewport={LIST_VIEWPORT}
      onViewportEnter={chain.trigger}
    >
      {CHRISTMAS_MISSIONS.map((mission, index) => (
        <MissionCard
          key={mission.level}
          {...mission}
          custom={{ index, chain }}
          chainTrigger={
            index >= stackDepth
              ? {
                  initial: "enter",
                  whileInView: "settled",
                  viewport: LIST_CHAIN_VIEWPORT,
                }
              : undefined
          }
          zIndex={CHRISTMAS_MISSIONS.length - index}
          onClaimed={onClaimed}
        />
      ))}
    </motion.ul>
  )
})

/** 聖誕任務列表：疊牌攤開 + 棒棒糖進度條合併，12 張模擬真實資料 */
const MissionListDemo = memo(() => {
  /** 重播輪次 */
  const [round, setRound] = useState(0)
  /** 循環任務的累計投注 */
  const [betTotal, setBetTotal] = useState(CHRISTMAS_CYCLE.initialBet)
  /** 入帳飛行中的 chip */
  const [flights, setFlights] = useState<RewardFlight[]>([])
  /** 面板，飛行起訖點都相對它 */
  const panelRef = useRef<HTMLDivElement>(null)
  /** 看板兩個數字欄，飛行終點 & punch 對象 */
  const cashRef = useRef<HTMLSpanElement>(null)
  const parolRef = useRef<HTMLSpanElement>(null)
  /** 看板數值 */
  const cashValue = useMotionValue(CHRISTMAS_BOARD_INITIAL.cash)
  const parolValue = useMotionValue(CHRISTMAS_BOARD_INITIAL.parol)
  /** 飛行流水號 */
  const flightIdRef = useRef(0)
  /** 待入帳的數，按飛行 id 記 */
  const pendingRef = useRef<Record<number, number>>({})

  /** 看板入帳：數字滾到新值 & punch */
  const settle = useMemoizedFn((kind: RewardFlight["kind"], amount: number) => {
    const value = kind === "cash" ? cashValue : parolValue
    const el = kind === "cash" ? cashRef.current : parolRef.current
    animate(value, value.get() + amount, BOARD_ROLL_TRANSITION)
    if (el) animate(el, BOARD_PUNCH_KEYFRAMES, { duration: 0.3 })
  })

  /** 量元素中心，相對面板 */
  const measureCenter = (rect: DOMRect, panelRect: DOMRect) => ({
    x: rect.left - panelRect.left + rect.width / 2,
    y: rect.top - panelRect.top + rect.height / 2,
  })

  /** 彈窗關閉 → 看板在畫面裡就讓兩顆 chip 從彈窗位置飛進去再入帳；看板在畫面外或量不到位置就直接入帳 */
  const handleClaimed = useMemoizedFn(
    ({ cash, parol, rects }: ClaimedPayload) => {
      const panelRect = panelRef.current?.getBoundingClientRect()
      const cashRect = cashRef.current?.getBoundingClientRect()
      const parolRect = parolRef.current?.getBoundingClientRect()
      /** 看板數字欄露在視口裡 */
      const boardVisible =
        !!cashRect && cashRect.bottom > 0 && cashRect.top < window.innerHeight
      if (!rects || !panelRect || !cashRect || !parolRect || !boardVisible) {
        settle("cash", cash)
        if (parol) settle("parol", parol)
        return
      }
      const next: RewardFlight[] = [
        {
          id: flightIdRef.current++,
          kind: "cash",
          label: `₱${cash}`,
          from: measureCenter(rects.cash, panelRect),
          to: measureCenter(cashRect, panelRect),
        },
      ]
      pendingRef.current[next[0].id] = cash
      if (parol && rects.parol) {
        const flight: RewardFlight = {
          id: flightIdRef.current++,
          kind: "parol",
          label: `🏮 ×${parol}`,
          from: measureCenter(rects.parol, panelRect),
          to: measureCenter(parolRect, panelRect),
        }
        pendingRef.current[flight.id] = parol
        next.push(flight)
      }
      setFlights((prev) => [...prev, ...next])
    },
  )

  /** chip 扎進看板欄位 → 入帳 & punch */
  const handleFlightComplete = useMemoizedFn((flight: RewardFlight) => {
    setFlights((prev) => prev.filter((f) => f.id !== flight.id))
    const amount = pendingRef.current[flight.id] ?? 0
    delete pendingRef.current[flight.id]
    settle(flight.kind, amount)
  })

  /** 點重播 → 整塊重掛載、投注與看板歸回初始 */
  const handleReplay = useMemoizedFn(() => {
    setRound((prev) => prev + 1)
    setBetTotal(CHRISTMAS_CYCLE.initialBet)
    setFlights([])
    cashValue.set(CHRISTMAS_BOARD_INITIAL.cash)
    parolValue.set(CHRISTMAS_BOARD_INITIAL.parol)
  })

  /** 點模擬投注 → 累計投注加一筆 */
  const handleBet = useMemoizedFn(() =>
    setBetTotal((prev) => prev + CYCLE_BET_STEP),
  )

  return (
    <DemoCard
      className={styles.missionListDemo}
      title="聖誕任務列表"
      desc="Content 的組件順序：看板（整張底圖，絕對定位今日已領彩金、PAROL 與簽到進程）、循環任務、任務列表。看板與循環任務是同一款浮出水面、錯拍 0.15，殼浮起大半後簽到進程才逐格點亮、循環任務的條才長；列表等點亮波浪掃到今天那一刻才疊牌攤開。點 LV 3 的 CLAIM 開箱揭曉，關窗那一刻彈窗裡的 ₱ 與 🏮 兩顆 chip 不跟著淡掉、脫離彈窗飛進看板對應欄位，到達才滾數字加 punch；看板滾出畫面時不飛、直接入帳。充值任務綠底、投注任務酒紅底；按模擬投注看循環任務滿一輪的歸零續長。"
      toolbar={
        <div className="missionListDemo-toolbar">
          <MotionButton className="missionListDemo-bet" onClick={handleBet}>
            模擬投注 +{formatThousand(CYCLE_BET_STEP, 0)}
          </MotionButton>
          <MotionButton
            className="missionListDemo-replay"
            onClick={handleReplay}
          >
            重播
          </MotionButton>
        </div>
      }
    >
      <DemoCard.Col label="看板 → 循環任務 → 任務列表">
        {/* 重播就整塊重掛載 */}
        <div key={round} ref={panelRef} className="missionListDemo-content">
          <RewardBoard
            cashValue={cashValue}
            parolValue={parolValue}
            cashRef={cashRef}
            parolRef={parolRef}
          />
          <CycleMission betTotal={betTotal} />
          <MissionList onClaimed={handleClaimed} />
          {/* 入帳飛行層 */}
          {flights.map((flight, order) => (
            <motion.span
              key={flight.id}
              className="missionListDemo-flight"
              {...buildRewardFlightAnim(flight, order)}
              onAnimationComplete={() => handleFlightComplete(flight)}
            >
              <span className="missionListDemo-flightChip">{flight.label}</span>
            </motion.span>
          ))}
        </div>
      </DemoCard.Col>
    </DemoCard>
  )
})

export default MissionListDemo
