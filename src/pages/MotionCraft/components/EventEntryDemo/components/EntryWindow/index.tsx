import type { PlayingTracks } from "../../../../tracks"
import {
  CLAIM_BTN_HOVER,
  CLAIM_CLOSE_HOVER,
} from "../../../ClaimBankDemo/components/ClaimAllWindow/animations"
import { ENTRY_BTN_TAP, playEntryLeave, playEntryOpen } from "./animations"
import styles from "./index.module.scss"
import { ENTRY_GUARD_MS, ENTRY_HURRY_RATE, type EntryWay } from "./plans"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { memo, useLayoutEffect, useRef, useState } from "react"

type EntryWindowProps = {
  /** 打開了沒 */
  isOpen: boolean
  /** 播放速度 */
  rate?: number
  /** 按了 VIEW EVENT 或關閉，窗開始離開 */
  onLeave: (way: EntryWay) => void
  /** 窗整個離開畫面 */
  onClosed: (way: EntryWay) => void
}

/** 活動入口的窗：背景 → 三處星光 → 按鈕 → 標題 → 關閉 */
const EntryWindow = memo(
  ({ isOpen, rate = 1, onLeave, onClosed }: EntryWindowProps) => {
    /**
     * 窗裡走到哪：
     * playing → 還在進場
     * done → 站好了，等使用者按
     * leaving → 按了，正在離開
     **/
    const [step, setStep] = useState<"playing" | "done" | "leaving">("playing")
    /** 窗的根元素 */
    const stageRef = useRef<HTMLDivElement>(null)
    /** 這一次播過的每一段：打開、離開 */
    const motionsRef = useRef<PlayingTracks[]>([])
    /** 窗在滑鼠底下關掉時收不到離開，關掉就換一顆新的按鈕 */
    const resetKey = isOpen ? "open" : "closed"

    // 打開 → 從頭播；關掉 → 全部收掉
    useLayoutEffect(() => {
      if (!isOpen || !stageRef.current) return
      const motion = playEntryOpen(stageRef.current, rate)
      motionsRef.current = [motion]
      setStep("playing")
      motion.finished.then((isDone) => {
        if (isDone) setStep((now) => (now === "playing" ? "done" : now))
      })
      return () => {
        motionsRef.current.forEach((item) => item.stop())
        motionsRef.current = []
      }
    }, [isOpen, rate])

    /** 按 VIEW EVENT 或關閉 → 窗離開 */
    const leave = useMemoizedFn(async (way: EntryWay) => {
      const [motion] = motionsRef.current
      if (!motion || !stageRef.current || step === "leaving") return
      if (way === "view" && step === "playing" && motion.now() < ENTRY_GUARD_MS)
        return
      setStep("leaving")
      motion.hurry(ENTRY_HURRY_RATE[way])
      onLeave(way)
      const leaving = playEntryLeave(way, stageRef.current, rate)
      motionsRef.current.push(leaving)
      if (await leaving.finished) onClosed(way)
    })
    /** 按 VIEW EVENT */
    const handleView = useMemoizedFn(() => leave("view"))
    /** 按右上角關閉 */
    const handleClose = useMemoizedFn(() => leave("close"))

    return (
      <div
        ref={stageRef}
        className={clsx(
          styles.entryWindow,
          !isOpen && styles["entryWindow--closed"],
          step === "done" && styles["entryWindow--idle"],
        )}
      >
        <div className="entryWindow-body">
          {/* 標題後面的佈景，標題以下的部分裁掉 */}
          <div className="entryWindow-set">
            {/* 三位女生 */}
            <i className="entryWindow-art entryWindow-girls" />
            {/* 光束 & 兩側的大樓 & 兩側的椰子樹 */}
            <i className="entryWindow-art entryWindow-beam" />
            <i className="entryWindow-art entryWindow-cityRight" />
            <i className="entryWindow-art entryWindow-cityLeft" />
            <i className="entryWindow-art entryWindow-palmLeft" />
            <i className="entryWindow-art entryWindow-palmRight" />
            {/* 懸著的金幣 & 金幣堆 & 金豬 & 任務清單 */}
            <i className="entryWindow-art entryWindow-peso" />
            <i className="entryWindow-art entryWindow-coins" />
            <i className="entryWindow-art entryWindow-pig" />
            <i className="entryWindow-art entryWindow-list" />
            {/* 三處星光 */}
            <i className="entryWindow-art entryWindow-starRing" />
            <i className="entryWindow-art entryWindow-starLeft" />
            <i className="entryWindow-art entryWindow-starRight" />
          </div>
          {/* 按鈕：VIEW EVENT */}
          <div className="entryWindow-art entryWindow-button">
            <MotionButton
              key={resetKey}
              className="entryWindow-btn"
              disabled={!isOpen || step === "leaving"}
              whileHover={CLAIM_BTN_HOVER}
              whileTap={ENTRY_BTN_TAP}
              onClick={handleView}
            />
          </div>
          {/* 標題：X-B○MB CASH BLAST! UP TO ₱100,000 → 補上缺口的炸彈 & 火花 */}
          <div className="entryWindow-art entryWindow-title">
            <div className="entryWindow-art entryWindow-bomb">
              <i className="entryWindow-art entryWindow-spark" />
            </div>
          </div>
          {/* 右上角關閉 */}
          <span className="entryWindow-corner">
            <MotionButton
              key={resetKey}
              className="entryWindow-close"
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

export default EntryWindow
