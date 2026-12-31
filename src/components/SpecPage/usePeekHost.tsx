import Peek from "./components/Peek"
import { SPEC_LAND_FLASH, SPEC_LAND_FLASH_TIMING } from "./constants"
import { PeekContext, usePeek, type SpecPeekView } from "./peekContext"
import { readPeekSpot, type PeekMove, type PeekSpot } from "./peekMotion"
import { useMemoizedFn } from "ahooks"
import { useId, useLayoutEffect, useMemo, useRef, useState } from "react"

/** 打開的一塊現在的樣子 */
type PeekState = {
  /** 是哪一顆連結打開的 */
  key: string
  /** 那顆連結 */
  el: HTMLElement
  /** 一層一層走進來的內容，最後一個是正在看的 */
  views: (SpecPeekView & { isAll?: boolean })[]
  /** 怎麼變成現在這樣的 */
  move: PeekMove
}

/** 連結離畫面頂端不到這個距離，就當作已經捲出畫面 */
const PEEK_GONE_TOP = 48
/** 連結捲出畫面時收起，把它帶回畫面的哪個高度 */
const PEEK_RETURN_RATIO = 0.35

/** 規格內容的捲動容器 */
export const findSpecMain = (el: Element) =>
  el.closest<HTMLElement>(".specPage-main")

/**
 * 讓這裡的連結在下面打開一塊，看完收起，人不離開。
 *
 * 表格的一列、一行字、一條清單各用一次：
 * context → 用 PeekContext 包住連結所在的那一段
 * panel → 放在那一段的正下方，沒有打開就是 null
 *
 * 一、同一段最多開一塊，點另一顆連結就換內容；不同段的可以同時開著
 * 二、已經在別人打開的那一塊、或外層的一列裡面時，直接用外層的，不再往下疊
 * 三、連結已經捲出畫面時收起，會把連結帶回畫面
 */
const usePeekHost = () => {
  /** 外層的 */
  const outer = usePeek()
  /** 打開的一塊，沒有就是收著 */
  const [state, setState] = useState<PeekState | null>(null)
  /** 打開的那一塊的 id */
  const panelId = useId()
  /** 打開的那一塊 */
  const boxRef = useRef<HTMLDivElement>(null)
  /** 內容換掉之前，畫面上的位置 */
  const beforeRef = useRef<PeekSpot | null>(null)
  /** 拿掉那一塊之後，要帶回畫面的連結 */
  const returnRef = useRef<HTMLElement | null>(null)

  const isClosing = state?.move === "close"
  const view = state?.views[state.views.length - 1]

  /** 換成下一個樣子，先記下畫面上現在的位置，動畫從那裡接著走 */
  const change = useMemoizedFn((next: PeekState) => {
    const box = boxRef.current
    const main = box && findSpecMain(box)
    beforeRef.current = main ? readPeekSpot(box, main) : null
    setState(next)
  })

  /** 收完了 → 拿掉那一塊 */
  const handleClosed = useMemoizedFn(() => setState(null))

  /** 收起 → 回到那顆連結 */
  const handleClose = useMemoizedFn(() => {
    if (!state || isClosing) return
    const { el } = state
    const viewTop = findSpecMain(el)?.getBoundingClientRect().top ?? 0
    if (el.getBoundingClientRect().top - viewTop < PEEK_GONE_TOP) {
      returnRef.current = el
      setState(null)
    } else {
      change({ ...state, move: "close" })
    }
    el.focus({ preventScroll: true })
  })

  // 連結捲出畫面時收起 → 那一塊一拿掉，就把連結帶回畫面並亮一下
  useLayoutEffect(() => {
    const el = returnRef.current
    const main = el && findSpecMain(el)
    if (state || !main) return
    returnRef.current = null
    const top =
      el.getBoundingClientRect().top -
      main.getBoundingClientRect().top -
      main.clientHeight * PEEK_RETURN_RATIO
    main.scrollBy({ top, behavior: "instant" })
    el.animate(SPEC_LAND_FLASH, SPEC_LAND_FLASH_TIMING)
  }, [state])

  /** 點這一段的連結 → 打開、換成它的內容，或收起 */
  const handleToggle = useMemoizedFn(
    (key: string, next: SpecPeekView, el: HTMLElement) => {
      if (state?.key !== key)
        return change({
          key,
          el,
          views: [next],
          move: state && !isClosing ? "swap" : "open",
        })
      if (isClosing) return change({ ...state, move: "open" })
      handleClose()
    },
  )

  /** 點裡面的連結 → 同一塊往裡走一層 */
  const handleIn = useMemoizedFn((_: string, next: SpecPeekView) => {
    if (state) change({ ...state, views: [...state.views, next], move: "in" })
  })

  /** 返回上一層 */
  const handleBack = useMemoizedFn(() => {
    if (state)
      change({ ...state, views: state.views.slice(0, -1), move: "back" })
  })

  /** 很長的內容全部打開 */
  const handleAll = useMemoizedFn(() => {
    if (!state || !view) return
    const views = [...state.views.slice(0, -1), { ...view, isAll: true }]
    change({ ...state, views, move: "all" })
  })

  const openKey = isClosing ? undefined : state?.key
  /** 這一段的連結用的 */
  const own = useMemo(
    () => ({ openKey, panelId, onToggle: handleToggle }),
    [openKey, panelId, handleToggle],
  )

  const originEl = state?.el
  const isAll = view?.isAll
  /** 打開的那一塊裡面的連結用的 */
  const inside = useMemo(
    () => ({
      panelId,
      originEl,
      isAll,
      onAll: handleAll,
      onToggle: handleIn,
    }),
    [panelId, originEl, isAll, handleAll, handleIn],
  )

  const panel = state && view && (
    <PeekContext.Provider value={inside}>
      <Peek
        id={panelId}
        boxRef={boxRef}
        beforeRef={beforeRef}
        el={state.el}
        views={state.views}
        move={state.move}
        onBack={handleBack}
        onClose={handleClose}
        onClosed={handleClosed}
      />
    </PeekContext.Provider>
  )

  return { context: outer ?? own, panel: outer ? null : panel, openKey }
}

export default usePeekHost
