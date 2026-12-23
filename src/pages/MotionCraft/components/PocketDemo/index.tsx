import { POCKET_CARD_VARIANTS } from "../../animations"
import {
  POCKET_CREATE_DELAY_MS,
  POCKET_ROWS,
  type PocketPhase,
} from "../../constants"
import DemoCard from "../DemoCard"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn, useTimeout } from "ahooks"
import clsx from "clsx"
import { motion } from "framer-motion"
import { memo, useState } from "react"

/** 建立與關閉卡片：參考 Revolut 建立 Pocket 的流程 */
const PocketDemo = memo(() => {
  /** 流程階段 */
  const [phase, setPhase] = useState<PocketPhase>("idle")

  // 建立中停留一下 → 卡片出現
  useTimeout(
    () => setPhase("open"),
    phase === "loading" ? POCKET_CREATE_DELAY_MS : undefined,
  )

  /** 卡片在畫面上 */
  const cardVisible = phase === "open" || phase === "closing"

  /** 點建立 → 建立中 */
  const handleCreate = useMemoizedFn(() => {
    if (phase === "idle") setPhase("loading")
  })
  /** 點關閉 → 卡片縮回並散掉 */
  const handleClose = useMemoizedFn(() => setPhase("closing"))
  /** 散完 → 回到表單 */
  const handleSandEnd = useMemoizedFn(() => setPhase("idle"))

  return (
    <DemoCard
      className={styles.pocketDemo}
      title="建立後放大成整頁，關閉時散成沙"
      desc="按建立，等結果的那段畫面全暗，小卡從暗處淡出來、停一拍再放大撐滿，適合領獎與揭曉。關閉時先縮回小卡，再由左到右掃過散掉；沙粒是顆粒遮罩的近似做法，不是真粒子，掃過那 1 秒會逐幀重繪。"
      note="按建立看它放大，關掉看它散開"
    >
      <DemoCard.Col>
        <div className="pocketDemo-stage">
          {/* 表單：標題 → 建立鈕 */}
          {!cardVisible && (
            <div className="pocketDemo-form">
              <span className="pocketDemo-formTitle">Set up your Pocket</span>
              <MotionButton
                className="pocketDemo-create"
                onClick={handleCreate}
              >
                {phase === "loading" ? "Creating…" : "Create Pocket"}
              </MotionButton>
            </div>
          )}
          {/* 卡片：卡面 → 沙 */}
          {cardVisible && (
            <motion.div
              className={clsx(
                "pocketDemo-card",
                phase === "closing" && "pocketDemo-card--closing",
              )}
              variants={POCKET_CARD_VARIANTS}
              initial="hidden"
              animate={phase}
            >
              {/* 卡面：名稱 → 金額 → 列表 → 關閉鈕 */}
              <div className="pocketDemo-body">
                <span className="pocketDemo-name">Vacation</span>
                <span className="pocketDemo-amount">₱0</span>
                <div className="pocketDemo-rows">
                  {POCKET_ROWS.map((row) => (
                    <div key={row} className="pocketDemo-row">
                      {row}
                    </div>
                  ))}
                </div>
                <MotionButton
                  className="pocketDemo-close"
                  onClick={handleClose}
                >
                  Close Pocket
                </MotionButton>
              </div>
              {/* 沙 */}
              <div className="pocketDemo-sand">
                <div
                  className="pocketDemo-sandGrain"
                  onAnimationEnd={handleSandEnd}
                />
              </div>
            </motion.div>
          )}
        </div>
      </DemoCard.Col>
    </DemoCard>
  )
})

export default PocketDemo
