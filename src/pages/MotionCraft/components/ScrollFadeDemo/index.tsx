import useDemoVariant from "../../hooks/useDemoVariant"
import type { ScrollFadeVariant } from "../../types"
import DemoCard from "../DemoCard"
import {
  getScrollFadeLengths,
  SCROLL_FADE_MAX,
  SCROLL_FADE_OPTIONS,
  SCROLL_FADE_ROWS,
} from "./constants"
import styles from "./index.module.scss"
import { useMemoizedFn, useMount } from "ahooks"
import clsx from "clsx"
import { memo, useRef } from "react"

type ListProps = {
  /** 當前做法 */
  variant: ScrollFadeVariant
}

/** 可捲的清單 */
const List = memo(({ variant }: ListProps) => {
  /** 外框，漸隱的長度寫在它身上 */
  const boxRef = useRef<HTMLDivElement>(null)
  /** 捲動容器 */
  const scrollRef = useRef<HTMLDivElement>(null)
  /** 上一次寫的長度，沒變就不重寫 */
  const lastRef = useRef("")

  /** 照目前捲到哪，更新上下兩邊的漸隱長度 */
  const handleScroll = useMemoizedFn(() => {
    if (!boxRef.current || !scrollRef.current) return
    const { top, bottom } = getScrollFadeLengths(
      scrollRef.current,
      SCROLL_FADE_MAX,
    )
    if (lastRef.current === `${top}-${bottom}`) return
    lastRef.current = `${top}-${bottom}`
    boxRef.current.style.setProperty("--fade-top", `${top}px`)
    boxRef.current.style.setProperty("--fade-bottom", `${bottom}px`)
  })

  useMount(handleScroll)

  return (
    <div
      ref={boxRef}
      className={clsx("scrollFadeDemo-box", `scrollFadeDemo-box--${variant}`)}
    >
      <div
        ref={scrollRef}
        className="scrollFadeDemo-scroll"
        onScroll={handleScroll}
      >
        {SCROLL_FADE_ROWS.map((row) => (
          <div key={row.value} className="scrollFadeDemo-row">
            <span className="scrollFadeDemo-rowName">{row.name}</span>
            <span className="scrollFadeDemo-rowAmount">{row.amount}</span>
          </div>
        ))}
      </div>
    </div>
  )
})

/** 捲動區邊緣漸隱：內容自己淡掉與蓋一層底色兩種做法 */
const ScrollFadeDemo = memo(() => {
  /** 當前做法 */
  const { variant, changeVariant } = useDemoVariant(SCROLL_FADE_OPTIONS, "mask")

  /** 當前做法的說明 */
  const note =
    SCROLL_FADE_OPTIONS.find((option) => option.value === variant)?.note ?? ""

  return (
    <DemoCard
      className={styles.scrollFadeDemo}
      title="捲動區邊緣漸隱"
      variant={variant}
      variantOptions={SCROLL_FADE_OPTIONS}
      onVariantChange={changeVariant}
      desc="可以捲的區塊，哪一邊還有內容，哪一邊的邊緣才淡出去；還能捲多少就淡多長，捲到頭那一邊就是清楚的。不用另外放「還有更多」的提示。"
      note={note}
    >
      <DemoCard.Col>
        <List key={variant} variant={variant} />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default ScrollFadeDemo
