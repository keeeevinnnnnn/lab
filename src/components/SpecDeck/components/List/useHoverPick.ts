import { SPEC_DECK_AIM, SPEC_DECK_STAY_MS } from "../../constants"
import { useEventListener, useMemoizedFn, useUnmount } from "ahooks"
import { useRef, type PointerEvent } from "react"

/**
 * 滑過清單的一章，停一下才換成那一章。
 * 往右走多半是要去大畫面，停久一點才換，路上掃到的別章不算。
 * 回到首頁時清單剛好出現在滑鼠底下，滑鼠沒動也不算
 *
 * onPick → 換成哪一章，沒有就是總覽
 */
const useHoverPick = (onPick: (no?: string) => void) => {
  /** 上一次滑鼠在哪、什麼時候，累積往右與往下走了多少 */
  const pathRef = useRef({ x: 0, y: 0, time: 0, right: 0, down: 0 })
  /** 滑鼠最後停在畫面的哪裡 */
  const restRef = useRef({ x: -1, y: -1 })
  /** 等著換章的計時器 */
  const timerRef = useRef<number>()

  useUnmount(() => window.clearTimeout(timerRef.current))
  useEventListener(
    "pointermove",
    ({ clientX, clientY }) => {
      restRef.current = { x: clientX, y: clientY }
    },
    { capture: true },
  )

  /** 滑鼠動了 → 記下往哪個方向走 */
  const handleMove = useMemoizedFn(
    ({ clientX: x, clientY: y, timeStamp: time }: PointerEvent) => {
      const last = pathRef.current
      if (x === last.x && y === last.y) return
      const { pauseMs, keepRatio } = SPEC_DECK_AIM
      const keep = time - last.time > pauseMs ? 0 : keepRatio
      pathRef.current = {
        x,
        y,
        time,
        right: last.right * keep + (x - last.x),
        down: last.down * keep + (y - last.y),
      }
    },
  )

  /** 滑進一章 → 照方向決定停多久才換 */
  const handleEnter = useMemoizedFn((event: PointerEvent, no?: string) => {
    window.clearTimeout(timerRef.current)
    const { x, y } = restRef.current
    if (event.clientX === x && event.clientY === y) return
    handleMove(event)
    const { right, down } = pathRef.current
    const isToCover = right > 2 && right > Math.abs(down) * 0.7
    timerRef.current = window.setTimeout(
      () => onPick(no),
      isToCover ? SPEC_DECK_STAY_MS.toCover : SPEC_DECK_STAY_MS.normal,
    )
  })

  const handleLeave = useMemoizedFn(() => window.clearTimeout(timerRef.current))

  return { onMove: handleMove, onEnter: handleEnter, onLeave: handleLeave }
}

export default useHoverPick
