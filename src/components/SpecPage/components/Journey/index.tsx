import { SPEC_NAV_MOVE } from "../../animations"
import { useSpec } from "../../context"
import type { SpecJourney } from "../../types"
import PeekHost from "../PeekHost"
import Play from "../Play"
import Rich from "../Rich"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { motion } from "framer-motion"
import { memo, useId, useState } from "react"

type JourneyProps = {
  /** 幾條從頭走到尾的路 */
  items: SpecJourney[]
}

/** 從頭走到尾的路：選一條 → 照順序的每一張畫面 → 結尾 */
const Journey = memo(({ items }: JourneyProps) => {
  /** 右側畫面目前的情境 & 換畫面 */
  const { isPeek, sceneKey, onPick } = useSpec()
  /** 正在看第幾條路 */
  const [index, setIndex] = useState(0)
  /** 選中底 */
  const layoutId = useId()

  const journey = items[index]
  /** 右側畫面是這條路的第幾張，不在這條路上就是 -1 */
  const stopIndex =
    journey?.stops.findIndex((stop) => stop.scene === sceneKey) ?? -1

  /** 換一條路 → 從它的第一張開始 */
  const handleSelect = useMemoizedFn((next: number) => {
    const first = items[next]?.stops[0]
    setIndex(next)
    if (first && first.scene !== sceneKey) onPick(first.scene)
  })

  /** 看這條路的某一張 */
  const handleStop = useMemoizedFn((next: number) => {
    const stop = journey?.stops[next]
    if (stop && stop.scene !== sceneKey) onPick(stop.scene)
  })

  if (!journey) return null

  /** 已經在最後一張 */
  const isLast = stopIndex === journey.stops.length - 1

  return (
    <div className={styles.specJourney}>
      {/* 選一條路 */}
      <div className="specJourney-tabs">
        {items.map((item, i) => (
          <MotionButton
            key={item.label}
            className={clsx(
              "specJourney-tab",
              i === index && "specJourney-tab--active",
            )}
            onClick={() => handleSelect(i)}
          >
            {i === index && (
              <motion.span
                className="specJourney-tabBg"
                layoutId={layoutId}
                layoutDependency={index}
                transition={SPEC_NAV_MOVE}
              />
            )}
            <span className="specJourney-tabLabel">{item.label}</span>
          </MotionButton>
        ))}
      </div>

      {/* 照順序的每一張畫面 → 結尾 */}
      <ol className="specJourney-trail">
        {journey.stops.map((stop, i) => (
          <PeekHost key={stop.scene} isItem>
            <li
              className={clsx(
                "specJourney-stop",
                stopIndex >= 0 && i < stopIndex && "specJourney-stop--passed",
                i === stopIndex && "specJourney-stop--here",
              )}
              onClick={() => handleStop(i)}
            >
              <span className="specJourney-dot">{i + 1}</span>
              <span className="specJourney-stopText">
                {stop.via && (
                  <span className="specJourney-via">按「{stop.via}」</span>
                )}
                <span className="specJourney-stopLabel">{stop.label}</span>
                {stop.from && <Rich text={`[[${stop.from}]]`} />}
              </span>
              <Play active={i === stopIndex} />
            </li>
          </PeekHost>
        ))}
        <PeekHost isItem>
          <li
            className={clsx(
              "specJourney-end",
              !journey.end.isDone && "specJourney-end--open",
            )}
          >
            <span className="specJourney-dot" />
            <span className="specJourney-stopText">
              <strong className="specJourney-endLead">
                {journey.end.isDone ? "走完" : "原文寫到這裡"}
              </strong>
              <Rich text={journey.end.text} />
            </span>
          </li>
        </PeekHost>
      </ol>

      {/* 上一張 & 下一張：旁邊有畫面可以換才顯示 */}
      {!isPeek && (
        <div className="specJourney-pager">
          <MotionButton
            className="specJourney-btn"
            disabled={stopIndex <= 0}
            onClick={() => handleStop(stopIndex - 1)}
          >
            上一張
          </MotionButton>
          <MotionButton
            className="specJourney-btn"
            disabled={isLast}
            onClick={() => handleStop(stopIndex + 1)}
          >
            {stopIndex < 0 ? "從第一張開始" : "下一張"}
          </MotionButton>
        </div>
      )}
    </div>
  )
})

Journey.displayName = "Journey"

export default Journey
