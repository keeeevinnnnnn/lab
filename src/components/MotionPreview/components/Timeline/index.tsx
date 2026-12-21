import {
  getPreviewTimelineGrid,
  getPreviewTimelineLeft,
  getPreviewTimelineTicks,
  PREVIEW_TIMELINE_ROW_HEIGHT,
} from "../../constants"
import type { PreviewTrack } from "../../types"
import styles from "./index.module.scss"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import {
  Fragment,
  memo,
  type PointerEvent,
  type RefObject,
  useMemo,
} from "react"

type TimelineProps = {
  /** 軌道 */
  tracks: PreviewTrack[]
  /** 各組循環開或關 */
  enabled: Record<string, boolean>
  /** 時間軸畫出來的長度（ms） */
  windowMs: number
  /** 進場結束的時刻（ms），不播進場時不傳 */
  introEnd?: number
  /** 播放頭，位置由頁面每一幀直接寫 */
  headRef: RefObject<HTMLSpanElement>
  /** 按住拖動 → 跳到那一刻 */
  onScrub: (ms: number) => void
}

/** 時間軸：刻度 → 每個元素一條軌道 → 可拖的播放頭 */
const Timeline = memo(
  ({
    tracks,
    enabled,
    windowMs,
    introEnd,
    headRef,
    onScrub,
  }: TimelineProps) => {
    /** 每條軌道的黑條：同一條軌道有多條細軌時，黑條變細並上下排開 */
    const rows = useMemo(
      () =>
        tracks.map((track) => {
          const lanes = Math.max(...track.segs.map((seg) => seg[2] ?? 0)) + 1
          const height = lanes > 1 ? 3 : 6
          const top =
            (PREVIEW_TIMELINE_ROW_HEIGHT - (lanes * height + (lanes - 1) * 2)) /
            2
          return {
            ...track,
            bars: track.segs.map(([start, end, lane = 0]) => ({
              left: getPreviewTimelineLeft(start, windowMs),
              width: `calc(${getPreviewTimelineLeft(end, windowMs)} - ${getPreviewTimelineLeft(start, windowMs)})`,
              top: top + lane * (height + 2),
              height,
            })),
          }
        }),
      [tracks, windowMs],
    )
    /** 刻度 */
    const ticks = useMemo(() => getPreviewTimelineTicks(windowMs), [windowMs])
    /** 格線 */
    const grid = useMemo(() => getPreviewTimelineGrid(windowMs), [windowMs])

    /** 指標位置 → 毫秒 */
    const scrub = useMemoizedFn((event: PointerEvent<HTMLDivElement>) => {
      const box = event.currentTarget.getBoundingClientRect()
      const ratio = (event.clientX - box.left) / box.width
      onScrub(Math.min(Math.max(ratio, 0), 1) * windowMs)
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
      <div className={styles.timeline}>
        {/* 刻度 */}
        <div className="timeline-row timeline-row--axis">
          <span />
          <div className="timeline-lane">
            {ticks.map((ms) => (
              <span
                key={ms}
                className="timeline-tick"
                style={{ left: getPreviewTimelineLeft(ms, windowMs) }}
              >
                {ms / 1000}s
              </span>
            ))}
          </div>
        </div>

        {/* 軌道：階段標題 → 名稱 & 黑條 */}
        {rows.map((row) => (
          <Fragment key={row.name}>
            {row.group && (
              <div className="timeline-row timeline-row--group">
                <span>{row.group}</span>
                <div className="timeline-lane" />
              </div>
            )}
            <div
              className={clsx(
                "timeline-row",
                row.key && !enabled[row.key] && "timeline-row--off",
              )}
            >
              <span>{row.name}</span>
              <div className="timeline-lane">
                {row.bars.map((bar, index) => (
                  <i
                    key={index}
                    className={clsx(
                      "timeline-bar",
                      row.soft && "timeline-bar--soft",
                    )}
                    style={bar}
                  />
                ))}
              </div>
            </div>
          </Fragment>
        ))}

        {/* 拖動區：格線 → 進場結束線 → 播放頭 */}
        <div
          className="timeline-hit"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
        >
          {grid.map((ms) => (
            <span
              key={ms}
              className="timeline-grid"
              style={{ left: getPreviewTimelineLeft(ms, windowMs) }}
            />
          ))}
          {introEnd !== undefined && (
            <span
              className="timeline-mark"
              style={{ left: getPreviewTimelineLeft(introEnd, windowMs) }}
            />
          )}
          <span ref={headRef} className="timeline-head" />
        </div>
      </div>
    )
  },
)

export default Timeline
