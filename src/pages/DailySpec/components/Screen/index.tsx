import { DAILY_SPEC_ROW_MOVE, DAILY_SPEC_VALUE_SWAP } from "../../animations"
import { formatDailySpecTimeLeft, getDailySpecView } from "../../constants"
import type { DailySpecState } from "../../types"
import StatusRow from "../StatusRow"
import styles from "./index.module.scss"
import { formatThousand } from "@/utils/tool"
import { useInterval } from "ahooks"
import { motion } from "framer-motion"
import { memo, useMemo, useState } from "react"

type ScreenProps = {
  /** 示意畫面的狀態 */
  state: DailySpecState
}

/** 示意畫面：存款頁的 banner 與券 → 活動詳情頁 */
const Screen = memo(({ state }: ScreenProps) => {
  /** 現在時間 */
  const [now, setNow] = useState(() => Date.now())

  useInterval(() => setNow(Date.now()), 15_000)

  /** 兩個畫面各自要顯示什麼 */
  const view = useMemo(() => getDailySpecView(state), [state])
  const { current } = view

  return (
    <div className={styles.specScreen}>
      {/* 存款頁 */}
      <h3 className="specScreen-label">存款頁</h3>
      <div className="specScreen-panel">
        {current ? (
          <>
            {/* 活動小 banner */}
            <div className="specScreen-banner">
              <motion.div
                key={current.no}
                className="specScreen-bannerText"
                {...DAILY_SPEC_VALUE_SWAP}
              >
                <span className="specScreen-bannerLine">
                  Today&apos;s {current.ordinal} Deposit +{current.percent}%
                </span>
                <span className="specScreen-bannerSub">
                  (Up To ₱{formatThousand(current.maxBonus, 0)})
                </span>
              </motion.div>
              <span className="specScreen-bannerView">View</span>
            </div>

            {/* 券 */}
            {view.isCouponShown && (
              <div className="specScreen-coupon">
                <span className="specScreen-couponCheck" />
                <motion.span key={current.no} {...DAILY_SPEC_VALUE_SWAP}>
                  {current.ordinal} Deposit Bonus +{current.percent}% · Up To ₱
                  {formatThousand(current.maxBonus, 0)}
                </motion.span>
              </div>
            )}
          </>
        ) : (
          <p className="specScreen-empty">banner 與券都不顯示</p>
        )}
      </div>

      {/* 活動詳情頁 */}
      <h3 className="specScreen-label">活動詳情頁</h3>
      <div className="specScreen-panel">
        {view.isOpen ? (
          <>
            {/* 重置倒數 */}
            <div className="specScreen-countdown">
              <strong>{formatDailySpecTimeLeft(now)}</strong>
              <span>Resets daily at 00:00</span>
            </div>

            {/* 上方兩格 */}
            {current && (
              <div className="specScreen-stats">
                <div className="specScreen-stat">
                  <span className="specScreen-statLabel">Bonus %</span>
                  <motion.strong key={current.no} {...DAILY_SPEC_VALUE_SWAP}>
                    {view.isGuest && "Up To "}+{current.percent}%
                  </motion.strong>
                </div>
                <div className="specScreen-stat">
                  <span className="specScreen-statLabel">Max Bonus</span>
                  <motion.strong key={current.no} {...DAILY_SPEC_VALUE_SWAP}>
                    ₱{formatThousand(current.maxBonus, 0)}
                  </motion.strong>
                </div>
              </div>
            )}

            {/* 今日逐筆清單：欄名 → 每一筆 */}
            <div className="specScreen-list">
              <div className="specScreen-listHead">
                <span>Deposit No.</span>
                <span>Bonus</span>
                <span>Status</span>
              </div>
              {view.rows.map((row) => (
                <motion.div
                  key={row.no}
                  layout="position"
                  layoutDependency={view.order}
                  transition={DAILY_SPEC_ROW_MOVE}
                >
                  <StatusRow row={row} />
                </motion.div>
              ))}
            </div>

            {/* 完成提示 */}
            {view.isDone && (
              <p className="specScreen-congrats">
                Congrats on completing today&apos;s tasks!
              </p>
            )}

            <div className="specScreen-deposit">Deposit</div>
          </>
        ) : (
          <p className="specScreen-empty">入口不顯示，進不了詳情頁</p>
        )}
      </div>
    </div>
  )
})

export default Screen
