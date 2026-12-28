import { COMPARE_PLAY_HOVER } from "../../animations"
import {
  COMPARE_RATE_OPTIONS,
  COMPARE_SNAP_PX,
  COMPARE_TRACK_WIDTH,
  placeCompareMarks,
} from "../../constants"
import type { CompareMark } from "../../types"
import Segment from "../Segment"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn, useSize } from "ahooks"
import clsx from "clsx"
import { minBy } from "lodash"
import { memo, type PointerEvent, type RefObject, useMemo } from "react"

type TimeDockProps = {
  /** 播放中 */
  isPlaying: boolean
  /** 拖桿全長（ms） */
  totalMs: number
  /** 標在拖桿上的時刻，照先後排 */
  marks: CompareMark[]
  /** 播放速度 */
  rate: string
  /** 目前毫秒數，播放時每一幀直接寫 */
  timeRef: RefObject<HTMLSpanElement>
  /** 拖桿，播放時每一幀直接寫走到哪裡 */
  trackRef: RefObject<HTMLDivElement>
  /** 拖把，播放時每一幀直接寫毫秒數給讀屏 */
  headRef: RefObject<HTMLSpanElement>
  /** 點播放或暫停 */
  onToggle: () => void
  /** 拖動或點某個時刻 */
  onSeek: (ms: number) => void
  /** 換速度 */
  onRate: (value: string) => void
}

/** 底下的時間列：播放 → 目前毫秒數 → 拖桿 → 速度 */
const TimeDock = memo(
  ({
    isPlaying,
    totalMs,
    marks,
    rate,
    timeRef,
    trackRef,
    headRef,
    onToggle,
    onSeek,
    onRate,
  }: TimeDockProps) => {
    /** 拖桿多寬 */
    const trackSize = useSize(trackRef)

    /** 拖桿多寬（px），還沒量到先用預設的 */
    const trackWidth = trackSize?.width ?? COMPARE_TRACK_WIDTH
    /** 標在拖桿上的時刻，字寫在哪裡已經排好 */
    const placedMarks = useMemo(
      () => placeCompareMarks(marks, totalMs, trackWidth),
      [marks, totalMs, trackWidth],
    )

    /** 指標位置 → 毫秒；離最近的時刻夠近就停在那一刻 */
    const scrub = useMemoizedFn((event: PointerEvent<HTMLDivElement>) => {
      if (!trackRef.current) return
      const { left, width } = trackRef.current.getBoundingClientRect()
      const ratio = Math.min(Math.max((event.clientX - left) / width, 0), 1)
      const ms = ratio * totalMs
      const getDistance = (at: number) => (Math.abs(at - ms) / totalMs) * width
      const nearest = minBy(marks, (mark) => getDistance(mark.ms))?.ms ?? ms
      onSeek(getDistance(nearest) <= COMPARE_SNAP_PX ? nearest : ms)
    })
    /** 按下 → 之後移出範圍也繼續跟著指標 */
    const handlePointerDown = useMemoizedFn(
      (event: PointerEvent<HTMLDivElement>) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        scrub(event)
      },
    )
    /** 按住移動 → 跟著跳 */
    const handlePointerMove = useMemoizedFn(
      (event: PointerEvent<HTMLDivElement>) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) scrub(event)
      },
    )

    return (
      <footer className={styles.timeDock} data-morph="dock">
        {/* 播放 & 暫停 */}
        <MotionButton
          className="timeDock-play"
          whileHover={COMPARE_PLAY_HOVER}
          onClick={onToggle}
        >
          <svg className="timeDock-icon" viewBox="0 0 18 18">
            {isPlaying ? (
              <path d="M4 3h3.5v12H4zM10.5 3H14v12h-3.5z" />
            ) : (
              <path d="M5 2.8v12.4c0 .8.9 1.3 1.6.8l9-6.2c.6-.4.6-1.2 0-1.6l-9-6.2C5.9 1.5 5 2 5 2.8z" />
            )}
          </svg>
          <span className="timeDock-label">{isPlaying ? "暫停" : "播放"}</span>
        </MotionButton>
        {/* 目前毫秒數 */}
        <span className="timeDock-time">
          <span ref={timeRef}>0</span>
          <small>ms</small>
        </span>
        {/* 拖桿：走過的那一段 → 重要的時刻 → 拖把 */}
        <div ref={trackRef} className="timeDock-track">
          <span className="timeDock-bar">
            <span className="timeDock-fill" />
          </span>
          <div
            className="timeDock-hit"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
          />
          {placedMarks.map(({ ms, label, side, isBelow, isShort }) => (
            <button
              key={label}
              type="button"
              tabIndex={-1}
              className={clsx(
                "timeDock-mark",
                `timeDock-mark--${side}`,
                isBelow && "timeDock-mark--below",
                isShort && "timeDock-mark--short",
              )}
              style={{ left: `${(ms / totalMs) * 100}%` }}
              onClick={() => onSeek(ms)}
            >
              <span className="timeDock-markText">
                <b>{ms}</b>
                {label}
              </span>
            </button>
          ))}
          <span
            ref={headRef}
            className="timeDock-head"
            role="slider"
            tabIndex={0}
            aria-label="目前時刻"
            aria-valuemin={0}
            aria-valuemax={Math.round(totalMs)}
            aria-valuenow={0}
          />
        </div>
        {/* 速度 */}
        <Segment
          options={COMPARE_RATE_OPTIONS}
          value={rate}
          onChange={onRate}
        />
      </footer>
    )
  },
)

export default TimeDock
