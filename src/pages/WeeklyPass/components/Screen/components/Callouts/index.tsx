import { WEEKLY_PASS_CALLOUT_STEP } from "../../../../constants"
import type { WeeklyPassPart, WeeklyPassParts } from "../../../../types"
import { useSpec } from "@/components/SpecPage/context"
import clsx from "clsx"
import { Fragment, useEffect, useRef, useState, type RefObject } from "react"

/** 一個區塊在手機內容裡的位置 */
type CalloutSpan = {
  top: number
  height: number
}

type CalloutsProps = {
  /** 手機裡會捲動的內容區 */
  bodyRef: RefObject<HTMLDivElement>
  /** 這一頁由上到下的區塊 */
  parts: WeeklyPassParts
  /** 正在講的那一塊 */
  focus?: WeeklyPassPart
}

/** 捲到某一塊時，上面留多少 */
const CALLOUT_SCROLL_GAP = 8

/** 框外標註：手機左邊列出這一頁每一塊的名稱，跟著手機內容一起捲 */
const Callouts = ({ bodyRef, parts, focus }: CalloutsProps) => {
  /** 換畫面 */
  const { onPick } = useSpec()
  /** 標註的捲動區 */
  const railRef = useRef<HTMLDivElement>(null)
  /** 每一塊的位置 */
  const [spans, setSpans] = useState<CalloutSpan[]>([])
  /** 手機內容的總高度 */
  const [total, setTotal] = useState(0)

  /** 正在講的那一塊排第幾 */
  const focusIndex = parts.items.findIndex((part) => part.value === focus)
  /** 正在講的那一塊的頂端，沒有就是最上面 */
  const focusTop = spans[focusIndex]?.top ?? 0

  // 量每一塊的位置，哪一塊的大小變了就重量
  useEffect(() => {
    const body = bodyRef.current
    if (!body) return

    const els = parts.items.map((part) =>
      body.querySelector<HTMLElement>(`[data-part="${part.value}"]`),
    )

    const measure = () => {
      const box = body.getBoundingClientRect()
      // 手機整支被縮放時，畫面上的距離要換回內容自己的尺寸
      const scale = box.height / body.offsetHeight || 1

      setSpans(
        els.map((el) => {
          if (!el) return { top: 0, height: 0 }
          const rect = el.getBoundingClientRect()
          return {
            top: Math.round((rect.top - box.top) / scale + body.scrollTop),
            height: Math.round(rect.height / scale),
          }
        }),
      )
      setTotal(body.scrollHeight)
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(body)
    els.forEach((el) => el && observer.observe(el))
    return () => observer.disconnect()
  }, [bodyRef, parts])

  // 手機內容捲到哪，標註跟到哪；整塊捲出畫面的名稱另外標出來
  useEffect(() => {
    const body = bodyRef.current
    const rail = railRef.current
    if (!body || !rail) return

    const labels = [...rail.querySelectorAll<HTMLElement>("[data-label]")]

    const sync = () => {
      const top = body.scrollTop
      rail.scrollTop = top

      labels.forEach((label, index) => {
        const span = spans[index]
        if (!span) return
        label.dataset.dock = ""
        if (span.top + span.height <= top) label.dataset.dock = "up"
        if (span.top >= top + rail.clientHeight) label.dataset.dock = "down"
      })
    }

    sync()
    body.addEventListener("scroll", sync, { passive: true })
    return () => body.removeEventListener("scroll", sync)
  }, [bodyRef, spans])

  // 換了正在講的那一塊 → 手機捲到它
  useEffect(() => {
    bodyRef.current?.scrollTo({
      top: Math.max(0, focusTop - CALLOUT_SCROLL_GAP),
      behavior: "smooth",
    })
  }, [bodyRef, focus, focusTop])

  return (
    <div ref={railRef} className="wpScreen-rail">
      {spans.length > 0 && (
        <div className="wpScreen-railTrack" style={{ height: total }}>
          {parts.items.map((part, index) => {
            const span = spans[index]
            const end = spans[index + 1]?.top ?? total
            const isOn = part.value === focus

            return (
              <Fragment key={part.value}>
                {/* 區塊名稱：捲出去了就停在上緣或下緣 */}
                <button
                  type="button"
                  className={clsx(
                    "wpScreen-railLabel",
                    isOn && "wpScreen-railLabel--on",
                  )}
                  style={{
                    top: index * WEEKLY_PASS_CALLOUT_STEP,
                    bottom:
                      (parts.items.length - 1 - index) *
                      WEEKLY_PASS_CALLOUT_STEP,
                  }}
                  data-label
                  onClick={() => onPick(part.scene, { no: parts.no })}
                >
                  <span className="wpScreen-railName">{part.label}</span>
                </button>
                <i
                  className="wpScreen-railGap"
                  style={{
                    height: Math.max(
                      0,
                      end - span.top - WEEKLY_PASS_CALLOUT_STEP,
                    ),
                  }}
                />

                {/* 這一塊在手機上的範圍 */}
                <i
                  className={clsx(
                    "wpScreen-railMark",
                    isOn && "wpScreen-railMark--on",
                  )}
                  style={{ top: span.top + 3, height: span.height - 6 }}
                />
              </Fragment>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default Callouts
