import type { PlayingTracks } from "../../../../tracks"
import {
  CLAIM_BTN_HOVER,
  CLAIM_CLOSE_HOVER,
  playClaimEarly,
  playClaimLeave,
  playClaimOpen,
} from "./animations"
import {
  type ClaimReward,
  getClaimAmountScale,
  getClaimChars,
  getClaimCharXs,
} from "./constants"
import styles from "./index.module.scss"
import { buildClaimEarly, buildClaimOpen, CLAIM_HURRY_RATE } from "./plans"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { sumBy } from "lodash"
import {
  type CSSProperties,
  memo,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react"

/** 窗裡的金額：₱ → 數字 & 逗號，一個字一格 */
const Amount = memo(({ amount }: { amount: number }) => {
  /** 每一格在哪 */
  const xs = getClaimCharXs(amount)
  return (
    <div
      className="claimAllWindow-art claimAllWindow-amount"
      style={{ scale: getClaimAmountScale(amount) }}
    >
      {getClaimChars(amount).map((char, index) => (
        <span
          key={index}
          data-char={index}
          className={clsx(
            "claimAllWindow-char",
            char === "₱" && "claimAllWindow-char--peso",
            char === "," && "claimAllWindow-char--comma",
          )}
          style={{ "--x": xs[index] } as CSSProperties}
        >
          {/\d/.test(char) && (
            <i
              className="claimAllWindow-digits"
              style={{ "--digit": char } as CSSProperties}
            />
          )}
        </span>
      ))}
    </div>
  )
})

type ClaimAllWindowProps = {
  /** 領到哪幾關、各領多少 */
  rewards: ClaimReward[]
  /** 打開了沒 */
  isOpen: boolean
  /** 播放速度 */
  rate?: number
  /** 按了 Confirm 或關閉，窗開始離開：錢在這一刻入帳 */
  onLeave: () => void
  /** 窗整個離開畫面 */
  onClosed: () => void
}

/** 一鍵領取的窗：背景 → 等級牌 → 小豬 → YOU HAVE WON! → 金額 → 標題 → 按鈕 */
const ClaimAllWindow = memo(
  ({ rewards, isOpen, rate = 1, onLeave, onClosed }: ClaimAllWindowProps) => {
    /**
     * 窗裡走到哪：
     * playing → 還在加
     * done → 加完了，等使用者按
     * leaving → 按了，正在離開
     **/
    const [step, setStep] = useState<"playing" | "done" | "leaving">("playing")
    /** 窗的根元素 */
    const stageRef = useRef<HTMLDivElement>(null)
    /** 這一次播過的每一段：打開、離開 */
    const motionsRef = useRef<PlayingTracks[]>([])
    /** 一共領多少 */
    const amount = useMemo(() => sumBy(rewards, "amount"), [rewards])
    /** 打開窗的時間表 */
    const plan = useMemo(() => buildClaimOpen(rewards), [rewards])
    /** 窗在滑鼠底下關掉時收不到離開，關掉就換一顆新的按鈕 */
    const resetKey = isOpen ? "open" : "closed"

    // 打開 → 從頭播；關掉或換成別的獎金 → 全部收掉
    useLayoutEffect(() => {
      if (!isOpen || !stageRef.current) return
      const motion = playClaimOpen(plan, stageRef.current, rate)
      motionsRef.current = [motion]
      setStep("playing")
      motion.finished.then((isDone) => {
        if (isDone) setStep((now) => (now === "playing" ? "done" : now))
      })
      return () => {
        motionsRef.current.forEach((item) => item.stop())
        motionsRef.current = []
      }
    }, [isOpen, plan, rate])

    /** 按 Confirm 或關閉 → 還沒加完就直接換成總額 → 窗離開 */
    const handleClose = useMemoizedFn(async () => {
      const [motion] = motionsRef.current
      if (!motion || !stageRef.current || step === "leaving") return
      const now = motion.now()
      // 按鈕還沒站好，擋掉連點領取全部的第二下
      if (now < plan.readyAt) return
      setStep("leaving")
      if (now < plan.lastAt) {
        motion.stop()
        const early = playClaimEarly(
          buildClaimEarly(plan, amount, now),
          stageRef.current,
          rate,
        )
        motionsRef.current.push(early)
        if (!(await early.finished)) return
      } else motion.hurry(CLAIM_HURRY_RATE)
      if (!stageRef.current) return
      onLeave()
      const leaving = playClaimLeave(stageRef.current, rate)
      motionsRef.current.push(leaving)
      if (await leaving.finished) onClosed()
    })

    return (
      <div
        ref={stageRef}
        className={clsx(
          styles.claimAllWindow,
          !isOpen && styles["claimAllWindow--closed"],
        )}
      >
        <div className="claimAllWindow-body">
          {/* 光束 & 兩側的大樓 & 兩側的椰子樹 */}
          <i className="claimAllWindow-art claimAllWindow-beam" />
          <i className="claimAllWindow-art claimAllWindow-cityRight" />
          <i className="claimAllWindow-art claimAllWindow-cityLeft" />
          <i className="claimAllWindow-art claimAllWindow-palmLeft" />
          <i className="claimAllWindow-art claimAllWindow-palmRight" />
          {/* 三位女生 */}
          <i className="claimAllWindow-art claimAllWindow-girls" />
          {/* 金豬後面：從等級牌掉下來的金幣 & 最後懸著的那一枚 & 等級牌 */}
          {plan.drops.map((_, index) => (
            <i
              key={index}
              data-drop={index}
              className="claimAllWindow-art claimAllWindow-drop"
            />
          ))}
          <div className="claimAllWindow-art claimAllWindow-coin">
            <i className="claimAllWindow-coinFloat" />
          </div>
          <div className="claimAllWindow-art claimAllWindow-levels" aria-hidden>
            {rewards.map(({ level }, index) => (
              <span
                key={level}
                data-level={index}
                className="claimAllWindow-level"
              >
                Lv.{level}
              </span>
            ))}
          </div>
          {/* 兩側的金幣堆 & 任務清單 & 金豬 */}
          <i className="claimAllWindow-art claimAllWindow-coins" />
          <i className="claimAllWindow-art claimAllWindow-list" />
          <i className="claimAllWindow-art claimAllWindow-pig" />
          {/* 三處星光 */}
          <i className="claimAllWindow-art claimAllWindow-starRing" />
          <i className="claimAllWindow-art claimAllWindow-starLeft" />
          <i className="claimAllWindow-art claimAllWindow-starRight" />
          {/* YOU HAVE WON! */}
          <i className="claimAllWindow-art claimAllWindow-won" />
          {/* 金額 */}
          <Amount amount={amount} />
          {/* 標題：Unclaimed Rewards */}
          <i className="claimAllWindow-art claimAllWindow-titleTop" />
          <i className="claimAllWindow-art claimAllWindow-titleMain" />
          {/* 按鈕：Confirm */}
          <div className="claimAllWindow-art claimAllWindow-button">
            <MotionButton
              key={resetKey}
              className={clsx(
                "claimAllWindow-btn",
                step === "done" && "claimAllWindow-btn--breathe",
              )}
              disabled={!isOpen || step === "leaving"}
              whileHover={CLAIM_BTN_HOVER}
              onClick={handleClose}
            >
              Confirm
            </MotionButton>
          </div>
          {/* 右上角關閉 */}
          <span className="claimAllWindow-corner">
            <MotionButton
              key={resetKey}
              className="claimAllWindow-close"
              disabled={!isOpen || step === "leaving"}
              whileHover={CLAIM_CLOSE_HOVER}
              onClick={handleClose}
            />
          </span>
        </div>
      </div>
    )
  },
)

export default ClaimAllWindow
