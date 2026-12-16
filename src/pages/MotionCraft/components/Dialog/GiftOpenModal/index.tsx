import {
  GIFT_AMOUNT_VARIANTS,
  GIFT_ANTICIPATION_KEYFRAMES,
  GIFT_ANTICIPATION_TRANSITION,
  GIFT_BOX_ENTER,
  GIFT_DONE_DELAY_MS,
  GIFT_GLOW_VARIANTS,
  GIFT_HINT_ENTER,
  GIFT_LID_VARIANTS,
  GIFT_MOCK_POST_MS,
  GIFT_PAROL_VARIANTS,
  GIFT_SPARK_INDEXES,
  GIFT_SPARK_VARIANTS,
} from "./animations"
import styles from "./index.module.scss"
import useTopOffset from "@/hooks/useTopOffset"
import { defineModal } from "@/model/ui/useModal"
import { useMemoizedFn, useMount, useUnmount } from "ahooks"
import clsx from "clsx"
import { animate, motion } from "framer-motion"
import { useRef, useState } from "react"

/**
 * 開箱階段：
 * charging → 等接口，禮盒搖晃
 * open → 掀蓋揭曉中
 * done → 揭曉完，點任意處關閉
 **/
type GiftPhase = "charging" | "open" | "done"

/** 揭曉完兩顆獎勵 chip 在畫面上的位置，關窗後給外面接著飛 */
export type RevealRects = {
  cash: DOMRect
  parol: DOMRect | null
}

type GiftOpenModalProps = {
  /** 彩金 */
  cash: number
  /** PAROL 數 */
  parol: number
  /** 揭曉完 → 回報獎勵 chip 位置 */
  onRevealed?: (rects: RevealRects) => void
}

/** PC 給 iframe 算居中 */
const PC_MODAL_HEIGHT = 308

/** 開箱揭曉彈窗：去背禮盒（盒身 & 蓋 & 盒口光 & 火花）→ 獎勵 → 關閉提示 */
const GiftOpenModal = defineModal<GiftOpenModalProps>(
  ({ Dialog, onModalClose, setBgClose, cash, parol, onRevealed }) => {
    /** PC iframe 居中 */
    const marginTop = useTopOffset(PC_MODAL_HEIGHT)
    /** 開箱階段 */
    const [phase, setPhase] = useState<GiftPhase>("charging")
    /** 搖晃層，接口回來後在它身上做預備動作 */
    const shakeRef = useRef<HTMLDivElement>(null)
    /** 金額 & PAROL chip，揭曉完量位置 */
    const amountRef = useRef<HTMLSpanElement>(null)
    const parolRef = useRef<HTMLSpanElement>(null)
    /** 階段排程 */
    const timersRef = useRef<number[]>([])

    /** 開窗 → 假接口 → 揭曉 → 可關閉 */
    useMount(() => {
      timersRef.current.push(
        window.setTimeout(() => {
          setPhase("open")
          if (shakeRef.current)
            animate(
              shakeRef.current,
              GIFT_ANTICIPATION_KEYFRAMES,
              GIFT_ANTICIPATION_TRANSITION,
            )
          timersRef.current.push(
            window.setTimeout(() => {
              setPhase("done")
              setBgClose(true)
              if (amountRef.current)
                onRevealed?.({
                  cash: amountRef.current.getBoundingClientRect(),
                  parol: parolRef.current?.getBoundingClientRect() ?? null,
                })
            }, GIFT_DONE_DELAY_MS),
          )
        }, GIFT_MOCK_POST_MS),
      )
    })

    useUnmount(() => timersRef.current.forEach(clearTimeout))

    /** 揭曉完點任意處 → 關閉 */
    const handleClose = useMemoizedFn(() => {
      if (phase === "done") onModalClose()
    })

    /** 盒子 variants 名 */
    const boxState = phase === "charging" ? "closed" : "open"

    return (
      <Dialog
        className={styles.giftOpenModal}
        style={{ marginTop }}
        onClick={handleClose}
      >
        {/* 禮盒舞台 */}
        <motion.div className="giftOpenModal-stage" {...GIFT_BOX_ENTER}>
          <div
            ref={shakeRef}
            className={clsx(
              "giftOpenModal-shake",
              phase === "charging" && "giftOpenModal-shake--charging",
            )}
          >
            {/* 盒口光暈 */}
            <motion.span
              className="giftOpenModal-glow"
              variants={GIFT_GLOW_VARIANTS}
              initial="closed"
              animate={boxState}
            />
            {/* 盒身 */}
            <div className="giftOpenModal-body" />
            {/* 獎勵：金額 & PAROL，從盒口升起 */}
            <motion.span
              ref={amountRef}
              className="giftOpenModal-amount"
              variants={GIFT_AMOUNT_VARIANTS}
              initial="closed"
              animate={boxState}
            >
              ₱{cash}
            </motion.span>
            {parol > 0 && (
              <motion.span
                ref={parolRef}
                className="giftOpenModal-parol"
                variants={GIFT_PAROL_VARIANTS}
                initial="closed"
                animate={boxState}
              >
                🏮 ×{parol}
              </motion.span>
            )}
            {/* 火花 */}
            {GIFT_SPARK_INDEXES.map((index) => (
              <motion.span
                key={index}
                className="giftOpenModal-spark"
                custom={index}
                variants={GIFT_SPARK_VARIANTS}
                initial="closed"
                animate={boxState}
              />
            ))}
            {/* 盒蓋 */}
            <motion.div
              className="giftOpenModal-lid"
              variants={GIFT_LID_VARIANTS}
              initial="closed"
              animate={boxState}
            />
          </div>
        </motion.div>
        {/* 等接口 / 點任意處關閉 */}
        <div className="giftOpenModal-footer">
          {phase === "charging" && (
            <span className="giftOpenModal-hint">Opening...</span>
          )}
          {phase === "done" && (
            <motion.span className="giftOpenModal-hint" {...GIFT_HINT_ENTER}>
              Tap anywhere to collect
            </motion.span>
          )}
        </div>
      </Dialog>
    )
  },
  { bgClose: false },
)

export default GiftOpenModal
