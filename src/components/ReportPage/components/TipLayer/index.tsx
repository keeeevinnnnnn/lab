import type { ReportTipApi } from "../../types"
import { useMount, useUnmount } from "ahooks"
import { memo, useLayoutEffect, useRef, useState, type ReactNode } from "react"

/** 提示框離游標多遠 */
const TIP_OFFSET = 14
/** 提示框離視窗邊至少多遠 */
const TIP_EDGE = 8

type TipLayerProps = {
  /** 掛上時交出顯示與隱藏的操作，卸載時交回 null */
  onReady: (api: ReportTipApi | null) => void
}

/** 提示層：整份報表共用一個，跟著游標走，碰到視窗邊就翻到另一側 */
const TipLayer = memo(({ onReady }: TipLayerProps) => {
  /** 提示內容，null 是不顯示 */
  const [content, setContent] = useState<ReactNode>(null)
  /** 提示框 */
  const boxRef = useRef<HTMLDivElement>(null)
  /** 游標最後的位置 */
  const pointRef = useRef({ x: 0, y: 0 })

  /** 照游標位置擺提示框 */
  const place = () => {
    const box = boxRef.current
    if (!box) return
    const { x, y } = pointRef.current
    const { offsetWidth: width, offsetHeight: height } = box
    const left =
      x + TIP_OFFSET + width > window.innerWidth - TIP_EDGE
        ? x - width - TIP_OFFSET
        : x + TIP_OFFSET
    const top =
      y + TIP_OFFSET + height > window.innerHeight - TIP_EDGE
        ? y - height - TIP_OFFSET
        : y + TIP_OFFSET
    box.style.transform = `translate(${Math.max(TIP_EDGE, left)}px, ${Math.max(TIP_EDGE, top)}px)`
  }

  useMount(() =>
    onReady({
      show: (node, x, y) => {
        pointRef.current = { x, y }
        setContent(node)
        place()
      },
      hide: () => setContent(null),
    }),
  )
  useUnmount(() => onReady(null))

  // 內容換了大小會變 → 重新擺一次
  useLayoutEffect(place)

  if (content === null) return null

  return (
    <div ref={boxRef} className="reportPage-tip" role="tooltip">
      {content}
    </div>
  )
})

export default TipLayer
