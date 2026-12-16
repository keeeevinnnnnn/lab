import { CHECKIN_PRIZES, type CheckInPrize } from "../../../constants"
import CheckInResultModal from "../CheckInResultModal"
import {
  getLoserDim,
  getRingDistance,
  LOTTERY_CELL_VARIANTS,
  LOTTERY_CENTER_CELL,
  LOTTERY_CENTER_HOLD_MS,
  LOTTERY_COLLECT_DELAY_MS,
  LOTTERY_ENTER_ORDER,
  LOTTERY_FACE_SWAP,
  LOTTERY_FOOTER_ENTER,
  LOTTERY_IDLE_SPIN,
  LOTTERY_LANDING,
  LOTTERY_LANDING_ROUNDS,
  LOTTERY_MOCK_POST_MS,
  LOTTERY_RING,
  LOTTERY_TEXT_SWAP,
  LOTTERY_TICK,
  LOTTERY_TICK_STEPS,
  LOTTERY_WINNER_PUNCH,
} from "./animations"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { defineModal } from "@/model/ui/useModal"
import NiceModal from "@ebay/nice-modal-react"
import { useMemoizedFn, useUnmount } from "ahooks"
import clsx from "clsx"
import {
  animate,
  AnimatePresence,
  motion,
  type AnimationPlaybackControls,
} from "framer-motion"
import { useRef, useState } from "react"

/**
 * 抽獎階段：
 * idle → 待按 Draw
 * spinning → 空轉等結果
 * landing → 減速停向中獎格
 * done → 停定，等 Collect
 **/
type LotteryPhase = "idle" | "spinning" | "landing" | "done"

/** 跑燈：亮著的格、拖尾半亮的上一格、倒數 tick 的格，都是 DOM 序 */
type Lamp = {
  active: number | null
  trail: number | null
  tick: number | null
}

/** 全暗 */
const LAMP_OFF: Lamp = { active: null, trail: null, tick: null }

type LotteryModalProps = {
  /** 今天是第幾天，結果彈窗標題用 */
  day: number
  /** 結果彈窗 Claim 關窗前回調，帶回抽到的獎 */
  onDone: (prize: CheckInPrize) => void
}

/** 簽到抽獎九宮格（Mystery Box）：9 格全獎品 → Draw → 停在中獎格 → Collect 接結果彈窗 */
const LotteryModal = defineModal<LotteryModalProps>(
  ({ Dialog, onModalClose, day, onDone }) => {
    /** 抽獎階段 */
    const [phase, setPhase] = useState<LotteryPhase>("idle")
    /** 跑燈狀態 */
    const [lamp, setLamp] = useState<Lamp>(LAMP_OFF)
    /** 中獎格 DOM 序 */
    const [winnerCell, setWinnerCell] = useState<number | null>(null)
    /** 燈在外圈停下的位置，收束從這裡往兩側轉暗 */
    const [stopRing, setStopRing] = useState<number | null>(null)
    /** 結果文字 & Collect 已現身 */
    const [isCollectReady, setIsCollectReady] = useState(false)

    /** 進行中的跑燈動畫 */
    const spinRef = useRef<AnimationPlaybackControls | null>(null)
    /** 假接口、收進中間、Collect 延遲 timer */
    const timerRef = useRef<number>()
    /** 目前亮著的外圈位置，跑燈逐幀比對只在換格時 setState */
    const activeRef = useRef(0)
    /** 落點段的終點值，倒數幾格開始 tick 用 */
    const landingEndRef = useRef<number | null>(null)

    /** 中獎的獎品 */
    const winnerPrize = winnerCell === null ? null : CHECKIN_PRIZES[winnerCell]

    /** 跑燈逐幀：位置變了才更新，上一格留拖尾，落點倒數三格每跳一格 tick */
    const handleSpinUpdate = useMemoizedFn((value: number) => {
      const ring = Math.floor(value) % LOTTERY_RING.length
      if (ring === activeRef.current) return
      const trail = LOTTERY_RING[activeRef.current]
      activeRef.current = ring
      const cell = LOTTERY_RING[ring]
      const isCountdown =
        landingEndRef.current !== null &&
        value >= landingEndRef.current - LOTTERY_TICK_STEPS
      setLamp({ active: cell, trail, tick: isCountdown ? cell : null })
    })

    /** 停定 → 記下中獎格與停點 → 一拍後換結果文字 & Collect */
    const handleLanded = useMemoizedFn((cell: number, ring: number) => {
      setLamp({ active: cell, trail: null, tick: null })
      setWinnerCell(cell)
      setStopRing(ring)
      setPhase("done")
      timerRef.current = window.setTimeout(
        () => setIsCollectReady(true),
        LOTTERY_COLLECT_DELAY_MS,
      )
    })

    /** 結果回來 → 停空轉，從當前格再跑兩圈減速停在中獎格；中獎是中間格就停回起點、懸半拍再收進中間 */
    const handleResult = useMemoizedFn((cell: number) => {
      spinRef.current?.stop()
      setPhase("landing")
      const from = activeRef.current
      /** 中間格不在外圈路徑上 */
      const isCenter = cell === LOTTERY_CENTER_CELL
      const targetRing = isCenter ? from : LOTTERY_RING.indexOf(cell)
      const steps =
        LOTTERY_LANDING_ROUNDS * LOTTERY_RING.length +
        ((targetRing - from + LOTTERY_RING.length) % LOTTERY_RING.length)
      // 起終點各加半格：進位發生在格子中間，最後一格不會等到尾巴才跳
      landingEndRef.current = from + steps + 0.5
      spinRef.current = animate(from + 0.5, from + steps + 0.5, {
        ...LOTTERY_LANDING,
        onUpdate: handleSpinUpdate,
        onComplete: () => {
          if (!isCenter) return handleLanded(cell, targetRing)
          timerRef.current = window.setTimeout(
            () => handleLanded(cell, targetRing),
            LOTTERY_CENTER_HOLD_MS,
          )
        },
      })
    })

    /** 點 Draw → 空轉起跑，同時發抽獎（假接口）→ 結果回來接落點 */
    const handleDraw = useMemoizedFn(() => {
      if (phase !== "idle") return
      setPhase("spinning")
      spinRef.current = animate(0, LOTTERY_RING.length, {
        ...LOTTERY_IDLE_SPIN,
        onUpdate: handleSpinUpdate,
      })
      /** 假接口：9 格隨機抽一格 */
      const cell = Math.floor(Math.random() * CHECKIN_PRIZES.length)
      timerRef.current = window.setTimeout(
        () => handleResult(cell),
        LOTTERY_MOCK_POST_MS,
      )
    })

    /** 點 Collect → 關窗 → 開結果彈窗 */
    const handleCollect = useMemoizedFn(() => {
      if (!winnerPrize) return
      onModalClose()
      NiceModal.show(CheckInResultModal, {
        day,
        prize: winnerPrize,
        onClaim: onDone,
      })
    })

    /** 還沒按 Draw 可以關掉 */
    const handleClose = useMemoizedFn(() => onModalClose())

    useUnmount(() => {
      spinRef.current?.stop()
      window.clearTimeout(timerRef.current)
    })

    return (
      <Dialog className={styles.lotteryModal}>
        {/* 標題 */}
        <div className="lotteryModal-title">Mystery Box</div>
        {/* 九宮格：9 格全是獎品 */}
        <div className="lotteryModal-grid">
          {CHECKIN_PRIZES.map((prize, cellIndex) => {
            /** 這格在外圈的順時針位置，中間格 -1 */
            const ring = LOTTERY_RING.indexOf(cellIndex)
            /** 停定後離停點幾格，中間格算 0 */
            const distance =
              stopRing === null || ring < 0
                ? 0
                : getRingDistance(ring, stopRing)
            /** 停定後：中獎格 punch、其餘從停點往兩側依序轉暗；倒數 tick 到這格就脹一下；其餘時候走亮相 */
            const target =
              phase === "done" && winnerCell !== null
                ? cellIndex === winnerCell
                  ? LOTTERY_WINNER_PUNCH
                  : getLoserDim(distance)
                : cellIndex === lamp.tick
                  ? LOTTERY_TICK
                  : "settled"
            return (
              <motion.div
                key={prize.id}
                className={clsx(
                  "lotteryModal-cell",
                  cellIndex === lamp.active && "lotteryModal-cell--active",
                  cellIndex === lamp.trail && "lotteryModal-cell--trail",
                  cellIndex === winnerCell && "lotteryModal-cell--winner",
                )}
                custom={LOTTERY_ENTER_ORDER.indexOf(cellIndex)}
                variants={LOTTERY_CELL_VARIANTS}
                initial="enter"
                animate={target}
              >
                {/* 獎品圖 */}
                <span className="lotteryModal-prizeIcon">{prize.icon}</span>
                {/* 獎品名 */}
                <span className="lotteryModal-prizeLabel">{prize.label}</span>
              </motion.div>
            )
          })}
        </div>
        {/* 底部：狀態文字 → Draw / Collect */}
        <motion.div {...LOTTERY_FOOTER_ENTER} className="lotteryModal-footer">
          {/* 狀態文字：還沒中 / 你中了 X */}
          <div className="lotteryModal-status">
            <AnimatePresence mode="wait" initial={false}>
              {isCollectReady && winnerPrize ? (
                <motion.p key="won" {...LOTTERY_TEXT_SWAP}>
                  You won{" "}
                  <span className="lotteryModal-statusPrize">
                    {winnerPrize.label}
                  </span>
                </motion.p>
              ) : (
                <motion.p key="none" {...LOTTERY_TEXT_SWAP}>
                  You haven&apos;t won a prize yet.
                </motion.p>
              )}
            </AnimatePresence>
          </div>
          {/* Draw → 轉動中鎖住 → 停定後換 Collect；兩張按鈕面疊放換面 */}
          <MotionButton
            className={clsx(
              "lotteryModal-btn",
              (phase === "idle" || isCollectReady) &&
                "lotteryModal-btn--breathe",
              phase !== "idle" && !isCollectReady && "lotteryModal-btn--busy",
            )}
            disabled={phase !== "idle" && !isCollectReady}
            onClick={isCollectReady ? handleCollect : handleDraw}
          >
            <AnimatePresence initial={false}>
              {isCollectReady ? (
                <motion.span
                  key="collect"
                  {...LOTTERY_FACE_SWAP}
                  className={clsx(
                    "lotteryModal-btnFace",
                    "lotteryModal-btnFace--collect",
                  )}
                >
                  Collect
                </motion.span>
              ) : (
                <motion.span
                  key="draw"
                  {...LOTTERY_FACE_SWAP}
                  className={clsx(
                    "lotteryModal-btnFace",
                    "lotteryModal-btnFace--draw",
                  )}
                >
                  Draw
                </motion.span>
              )}
            </AnimatePresence>
          </MotionButton>
        </motion.div>
        {/* 關閉：只在還沒按 Draw 時給 */}
        {phase === "idle" && (
          <MotionButton className="lotteryModal-close" onClick={handleClose}>
            ×
          </MotionButton>
        )}
      </Dialog>
    )
  },
)

export default LotteryModal
