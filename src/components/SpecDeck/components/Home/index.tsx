import type { SpecDeckBrief, SpecDeckThumb, SpecDeckZone } from "../../types"
import Cover from "../Cover"
import List from "../List"
import Pitch from "../Pitch"
import styles from "./index.module.scss"
import { useEventListener, useMemoizedFn } from "ahooks"
import { memo, useLayoutEffect, useMemo, useState, type ReactNode } from "react"

type HomeProps = {
  brief: SpecDeckBrief
  zones: SpecDeckZone[]
  /** 正在看哪一章，首頁沒有 */
  chapterNo?: string
  /** 鍵盤現在管不管得到首頁 */
  isActive: boolean
  /** 第一次打開，播開頁的動畫 */
  isFresh: boolean
  /** 頂列滑到哪一類，那一類亮著 */
  litZone?: number
  thumb?: SpecDeckThumb
  renderScreen?: (scene: string) => ReactNode
  /** 打開某一節 */
  onOpen: (no: string) => void
}

/** 首頁：左邊一份清單，右邊一句話與一個大畫面，滑到哪一章，畫面就是哪一章 */
const Home = memo(
  ({
    brief,
    zones,
    chapterNo,
    isActive,
    isFresh,
    litZone,
    thumb,
    renderScreen,
    onOpen,
  }: HomeProps) => {
    /** 大畫面放哪一章，沒有就是總覽 */
    const [pickedNo, setPickedNo] = useState(chapterNo)

    // 打開了某一章 → 回來時大畫面停在那一章
    useLayoutEffect(() => {
      if (chapterNo) setPickedNo(chapterNo)
    }, [chapterNo])

    const chapters = useMemo(
      () => zones.flatMap((zone) => zone.chapters),
      [zones],
    )
    const picked = chapters.find(({ no }) => no === pickedNo)
    /** 總覽時大畫面放哪一章 */
    const cover =
      chapters.find(({ no }) => no === brief.cover) ??
      chapters.find(({ shots, asks }) => shots.length > 0 && !asks) ??
      chapters[0]

    /** 滑到清單的一章 */
    const handlePick = useMemoizedFn((no?: string) => setPickedNo(no))

    // 上下鍵選章，Enter 打開
    useEventListener("keydown", (event: KeyboardEvent) => {
      const { key, target, metaKey, altKey } = event
      if (!isActive || metaKey || altKey || target instanceof HTMLInputElement)
        return
      const index = chapters.findIndex(({ no }) => no === pickedNo)
      if (key === "ArrowDown" || key === "ArrowUp") {
        event.preventDefault()
        const next = Math.min(
          chapters.length - 1,
          index + (key === "ArrowDown" ? 1 : -1),
        )
        setPickedNo(chapters[next]?.no)
      }
      const first = (picked ?? cover)?.items[0]
      if (key === "Enter" && first && !(target instanceof HTMLButtonElement))
        onOpen(first.no)
    })

    if (!cover) return null

    return (
      <div className={styles.deckHome}>
        {/* 章節清單 */}
        <List
          zones={zones}
          pickedNo={picked?.no}
          isFresh={isFresh}
          litZone={litZone}
          onPick={handlePick}
          onOpen={onOpen}
        />

        {/* 一句話 → 大畫面 */}
        <div className="deckHome-stage">
          <Pitch
            key={picked?.no ?? "all"}
            brief={brief}
            picked={picked}
            firstNo={chapters[0]?.items[0]?.no ?? ""}
            onOpen={onOpen}
          />
          <Cover
            chapters={chapters}
            cover={cover}
            shown={picked ?? cover}
            isFresh={isFresh}
            thumb={thumb}
            renderScreen={renderScreen}
            onOpen={onOpen}
          />
        </div>
      </div>
    )
  },
)

Home.displayName = "Home"

export default Home
