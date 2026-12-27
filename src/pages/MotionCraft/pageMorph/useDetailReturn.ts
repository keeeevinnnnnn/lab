import { finishPageMorph } from "."
import type { DemoCategory } from "../types"
import { useLayoutEffect, useState } from "react"
import { useLocation } from "react-router-dom"

/** 去對照頁前記在瀏覽紀錄裡的東西，回來時照它還原 */
export type DetailReturnState = {
  /** 哪一件 */
  card: string
  /** 記號：這一頁是要從對照頁回來的 */
  isReturn: true
  /** 那一件離畫面頂端多遠（px），沒給就停在頁首 */
  top?: number
  /** 全部頁當時的篩選 */
  category?: DemoCategory | "all"
}

/** 剛離開的是哪一件的對照頁，用過就清掉；重新整理卡片頁時才不會誤以為是從那裡回來 */
let leftDetail = ""

/** 打開了某一件的對照頁 */
export const markDetailOpened = (name: string) => {
  leftDetail = name
}

/** 從對照頁回到卡片頁：捲回原本的位置、焦點回到入口；不是從那裡回來就回傳 null */
const useDetailReturn = () => {
  const location = useLocation()
  /** 要還原的東西 */
  const [saved] = useState<DetailReturnState | null>(() =>
    location.state?.isReturn && location.state.card === leftDetail
      ? location.state
      : null,
  )

  // 畫面畫出來之前就還原好，才不會先看到頁首
  useLayoutEffect(() => {
    leftDetail = ""
    if (!saved) return
    const entry = document.querySelector<HTMLElement>(
      `[data-entry="${saved.card}"]`,
    )
    const card = entry?.closest("section")
    if (saved.top === undefined) window.scrollTo(0, 0)
    else if (card)
      window.scrollBy(0, card.getBoundingClientRect().top - saved.top)
    entry?.focus({ preventScroll: true })
    finishPageMorph()
  }, [saved])

  return saved
}

export default useDetailReturn
