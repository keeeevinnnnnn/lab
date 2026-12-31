import { getSpecLinkName, stopSpecClick } from "../../constants"
import { useSpec } from "../../context"
import type { SpecPeekView } from "../../peekContext"
import {
  isPeekCalm,
  placePeekTip,
  playPeek,
  type PeekMove,
  type PeekSpot,
} from "../../peekMotion"
import GoLink from "../GoLink"
import { getPeekHead, PEEK_REVEAL_GAP, peekStack } from "./constants"
import styles from "./index.module.scss"
import { useMemoizedFn, useSize } from "ahooks"
import {
  memo,
  useEffect,
  useLayoutEffect,
  type MutableRefObject,
  type RefObject,
} from "react"

type PeekProps = {
  id: string
  boxRef: RefObject<HTMLDivElement>
  /** 內容換掉之前，畫面上的位置 */
  beforeRef: MutableRefObject<PeekSpot | null>
  /** 打開它的那顆連結 */
  el: HTMLElement
  /** 一層一層走進來的內容，最後一個是正在看的 */
  views: SpecPeekView[]
  move: PeekMove
  /** 返回上一層 */
  onBack: () => void
  /** 收起 */
  onClose: () => void
  /** 收完了 */
  onClosed: () => void
}

/** 原地打開的一塊：返回、名稱、去原處、收起 → 內容 */
const Peek = memo(
  ({
    id,
    boxRef,
    beforeRef,
    el,
    views,
    move,
    onBack,
    onClose,
    onClosed,
  }: PeekProps) => {
    /** 整份內容的索引 & 畫出參照指到的原文 */
    const { index, renderPeek } = useSpec()
    /** 這一塊的寬度，變了尖角要重新對準 */
    const width = useSize(boxRef)?.width

    // 內容換了 → 從原本的樣子接著動；剛打開的超出畫面就往上捲一點
    useLayoutEffect(() => {
      const box = boxRef.current
      const main = box?.closest<HTMLElement>(".specPage-main")
      if (!box || !main) return
      placePeekTip(box, el, move)
      const view = main.getBoundingClientRect()
      const over =
        box.getBoundingClientRect().bottom -
        view.bottom +
        PEEK_REVEAL_GAP.bottom
      const linkTop = el.getBoundingClientRect().top
      const room = linkTop - view.top - PEEK_REVEAL_GAP.top
      const before = beforeRef.current
      const animations = playPeek({ box, main, before, move })
      // 走進去或返回時，原本的連結已經不在，把焦點留在這一塊
      if (move === "in" || move === "back") box.focus({ preventScroll: true })
      const top = Math.min(over, room)
      if ((move === "open" || move === "swap") && top > 0)
        main.scrollBy({ top, behavior: isPeekCalm() ? "auto" : "smooth" })
      if (move === "close")
        Promise.all(animations.map((it) => it.finished))
          .then(onClosed)
          .catch(() => undefined)
      return () => animations.forEach((it) => it.cancel())
    }, [el, views, move])

    // 寬度變了 → 尖角重新對準
    useLayoutEffect(() => {
      if (boxRef.current) placePeekTip(boxRef.current, el)
    }, [width])

    // 按 Esc → 收起最後打開的那一塊；有彈窗蓋著時不管
    const handleKey = useMemoizedFn((event: KeyboardEvent) => {
      const isTop = peekStack[peekStack.length - 1] === id
      const isCovered = document.body.style.overflow === "hidden"
      if (event.key === "Escape" && isTop && !isCovered) onClose()
    })
    useEffect(() => {
      peekStack.push(id)
      window.addEventListener("keydown", handleKey)
      return () => {
        peekStack.splice(peekStack.indexOf(id), 1)
        window.removeEventListener("keydown", handleKey)
      }
    }, [id, handleKey])

    const view = views[views.length - 1]
    const previous = views[views.length - 2]
    if (!view) return null

    const { target, custom } = view
    const { no, name } = getPeekHead(view, index)
    /** 上一層叫什麼 */
    const backName =
      previous?.custom?.title ??
      (previous?.target &&
        `${previous.target.no} ${getSpecLinkName(previous.target, index)}`)

    return (
      <div
        ref={boxRef}
        id={id}
        className={styles.specPeek}
        role="region"
        aria-label={name}
        tabIndex={-1}
        onClick={stopSpecClick}
      >
        <div className="specPeek-inner">
          <i className="specPeek-tip" />
          <i className="specPeek-fill" />

          {/* 返回 → 名稱 → 去原處 → 收起 */}
          <header className="specPeek-head">
            {previous && (
              <button type="button" className="specPeek-back" onClick={onBack}>
                {backName}
              </button>
            )}
            <span className="specPeek-name">
              {no && <span className="specPeek-no">{no}</span>}
              {name}
            </span>
            {target && (
              <GoLink no={target.no} row={target.row}>
                到 {target.no}
              </GoLink>
            )}
            <button type="button" className="specPeek-close" onClick={onClose}>
              收起
            </button>
          </header>

          {/* 內容 */}
          <div key={views.length} className="specPeek-body">
            {target ? renderPeek?.(target) : custom?.content}
          </div>
        </div>
      </div>
    )
  },
)

Peek.displayName = "Peek"

export default Peek
