import DemoCard from "../DemoCard"
import { playLevelEnter } from "./animations"
import {
  LEVEL_ENTER_BOARDS,
  LEVEL_ENTER_BTN_TEXT,
  LEVEL_ENTER_ROWS,
} from "./constants"
import styles from "./index.module.scss"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { type CSSProperties, memo, useEffect, useRef, useState } from "react"

/** 一堆金幣 */
const Pile = memo(() => (
  <span className="levelEnterDemo-pile">
    <span className="levelEnterDemo-pileCoin" />
    <span className="levelEnterDemo-pileCoin" />
    <span className="levelEnterDemo-pileCoin" />
  </span>
))

/** 活動頁整頁進場 */
const LevelEnterDemo = memo(() => {
  /** 重播了幾次 */
  const [replayKey, setReplayKey] = useState(0)
  /** 手機畫面 */
  const phoneRef = useRef<HTMLDivElement>(null)

  // 進頁面或重播 → 捲回頂端從頭播一次
  useEffect(() => {
    if (!phoneRef.current) return
    return playLevelEnter(phoneRef.current)
  }, [replayKey])

  /** 重播 */
  const handleReplay = useMemoizedFn(() => setReplayKey((prev) => prev + 1))

  return (
    <DemoCard
      className={styles.levelEnterDemo}
      title="活動頁整頁進場"
      desc="活動頁在載入畫面關掉之後，從主視覺、兩塊看板到等級卡的整段進場。展示區可以往下捲，手機第一屏只放得下一張多一點的等級卡。"
      note="整頁先到位，一枚金幣從主視覺掉進第一張等級卡，變成一堆金幣"
      onReplay={handleReplay}
    >
      <DemoCard.Col>
        <div ref={phoneRef} className="levelEnterDemo-phone">
          {/* 可捲動的整頁：主視覺 → 兩塊看板 → 等級卡 */}
          <div className="levelEnterDemo-scroller">
            <div className="levelEnterDemo-content">
              {/* 主視覺 */}
              <div className="levelEnterDemo-banner">
                <span className="levelEnterDemo-bannerTitle">
                  NEW YEAR BONUS
                </span>
                <span className="levelEnterDemo-bannerAmount">
                  <span className="levelEnterDemo-bannerCoin">₱</span>
                  UP TO 100,000
                </span>
              </div>

              {/* 主視覺以下：兩塊看板 → 等級卡 */}
              <div className="levelEnterDemo-below">
                {LEVEL_ENTER_BOARDS.map((board) => (
                  <section key={board.value} className="levelEnterDemo-board">
                    <span className="levelEnterDemo-tab">{board.title}</span>
                    <div className="levelEnterDemo-boardBody">
                      <span className="levelEnterDemo-boardIcon" />
                      <div className="levelEnterDemo-boardInfo">
                        {board.label && (
                          <span className="levelEnterDemo-boardLabel">
                            {board.label}
                          </span>
                        )}
                        <span className="levelEnterDemo-boardAmount">
                          {board.amount}
                        </span>
                        {board.btn && (
                          <span className="levelEnterDemo-boardBtn">
                            {board.btn}
                          </span>
                        )}
                        {board.foot && (
                          <span className="levelEnterDemo-boardFoot">
                            {board.foot}
                          </span>
                        )}
                      </div>
                    </div>
                  </section>
                ))}

                <ul className="levelEnterDemo-list">
                  {LEVEL_ENTER_ROWS.map((row) => (
                    <li key={row.value} className="levelEnterDemo-card">
                      {/* 卡面：等級與進度文字 → 進度條 → 獎金與按鈕 */}
                      <div className="levelEnterDemo-cardBody">
                        <div className="levelEnterDemo-cardTop">
                          <span className="levelEnterDemo-lv">
                            Lv.{row.value}
                          </span>
                          <span className="levelEnterDemo-progressText">
                            {row.progressText}
                          </span>
                        </div>
                        <span className="levelEnterDemo-track">
                          <span
                            className="levelEnterDemo-fill"
                            style={
                              { "--progress": row.progress } as CSSProperties
                            }
                          />
                        </span>
                        <div className="levelEnterDemo-cardBottom">
                          <span className="levelEnterDemo-pill">
                            <Pile />
                            {row.reward}
                          </span>
                          <span
                            className={clsx(
                              "levelEnterDemo-btn",
                              `levelEnterDemo-btn--${row.status}`,
                            )}
                          >
                            {LEVEL_ENTER_BTN_TEXT[row.status]}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 掉下來的金幣 */}
              <span className="levelEnterDemo-fly">
                <span className="levelEnterDemo-flyDrop">
                  <span className="levelEnterDemo-flyFace">₱</span>
                </span>
              </span>
            </div>
          </div>

          {/* 假的載入畫面 */}
          <span className="levelEnterDemo-loading">
            <span className="levelEnterDemo-loadingRing" />
          </span>
        </div>
      </DemoCard.Col>
    </DemoCard>
  )
})

export default LevelEnterDemo
