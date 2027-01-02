import { startDeckMove } from "./deckMove"
import type { SpecDeckPage } from "./types"
import {
  findSpecRow,
  keepSpecLanded,
  readSpecBackLabel,
  SPEC_AT_PARAM,
  SPEC_BACK_STATE,
  SPEC_LAND_FLASH,
  SPEC_LAND_FLASH_TIMING,
  SPEC_LANDED_ATTR,
  SPEC_ROW_LAND_RATIO,
  SPEC_ROW_PARAM,
} from "@/components/SpecPage/constants"
import { useEventListener, useMemoizedFn } from "ahooks"
import { useLayoutEffect, useRef } from "react"
import { useLocation, useNavigate } from "react-router-dom"

type OpenOptions = {
  /** 從哪一節跳過來的，頂列就能回去 */
  from?: string
  /** 停在規則表的哪一列 */
  row?: string
  /** 直接換，不播過場：用鍵盤一節一節翻的時候 */
  isStill?: boolean
}

/** 現在是第幾筆瀏覽紀錄 */
const getHistoryIndex = (): number => window.history.state?.idx ?? 0

/** 停在規則表的某一列並標起來，回傳離開時要收掉的；找不到那一列就留在開頭 */
const landOnRow = (stage: HTMLElement, no: string, row: string) => {
  const target = findSpecRow(stage, no, row)
  if (!target?.hasAttribute("data-row")) return
  const land = () =>
    stage.scrollBy({
      top:
        target.getBoundingClientRect().top -
        stage.getBoundingClientRect().top -
        stage.clientHeight * SPEC_ROW_LAND_RATIO,
    })
  land()
  target.setAttribute(SPEC_LANDED_ATTR, "")
  target.animate(SPEC_LAND_FLASH, SPEC_LAND_FLASH_TIMING)
  const stopKeeping = keepSpecLanded(stage, land)
  return () => {
    stopKeeping()
    target.removeAttribute(SPEC_LANDED_ATTR)
  }
}

/**
 * 網址上的小節編號決定看到哪一頁，沒有就是首頁。
 *
 * 一、點清單、小節卡、參照，按瀏覽器的上一頁，都走同一套過場
 * 二、從參照跳過來的記得是從哪裡來，頂列可以回去
 * 三、按上一頁回來時，捲回離開時的位置
 *
 * pages → 照順序排成一條的每一頁
 */
const useDeckRoute = (pages: SpecDeckPage[]) => {
  const { search, state, pathname } = useLocation()
  const navigate = useNavigate()

  /** 打開後那一頁的捲動區 */
  const stageRef = useRef<HTMLDivElement>(null)
  /** 每一筆瀏覽紀錄離開時捲到哪 */
  const topsRef = useRef(new Map<number, number>())
  /** 正在看的是第幾筆瀏覽紀錄 */
  const indexRef = useRef(getHistoryIndex())
  /** 這一次是按瀏覽器的上一頁、下一頁來的 */
  const isPopRef = useRef(false)

  const params = new URLSearchParams(search)
  const row = params.get(SPEC_ROW_PARAM)
  /** 編號在哪一頁，給的是章號就是那一章的第一節 */
  const findPage = (no: string | null) =>
    pages.find(({ item }) => item.no === no) ??
    pages.find(({ section }) => section.no === no)
  const page = findPage(params.get(SPEC_AT_PARAM))
  /** 正在看哪一節，首頁沒有 */
  const at = page?.item.no
  const pageIndex = page ? pages.indexOf(page) : -1

  // 換了一頁 → 捲回離開時的位置，或停在網址上那一列
  useLayoutEffect(() => {
    const stage = stageRef.current
    const index = getHistoryIndex()
    const top = isPopRef.current ? topsRef.current.get(index) : undefined
    indexRef.current = index
    isPopRef.current = false
    if (!stage || !at) return
    if (top !== undefined) {
      stage.scrollTop = top
      return
    }
    if (row) return landOnRow(stage, at, row)
  }, [at, row])

  /** 播過場換到某一頁，沒有就是回首頁 */
  const move = useMemoizedFn(
    (next: SpecDeckPage | undefined, onSwap: () => void, isStill = false) => {
      if (stageRef.current)
        topsRef.current.set(indexRef.current, stageRef.current.scrollTop)
      if (isStill) return onSwap()
      const inWay = at ? "swap" : "in"
      startDeckMove({
        way: next ? inWay : "out",
        chapter: (next ?? page)?.section.no ?? "",
        to: next?.item.no,
        onSwap,
      })
    },
  )

  /** 打開某一節；已經在這一節，就只停到指定的那一列 */
  const handleOpen = useMemoizedFn(
    (no: string, { from, row: toRow, isStill }: OpenOptions = {}) => {
      const next = findPage(no)
      if (!next) return
      if (next === page && (!toRow || toRow === row)) {
        if (toRow && stageRef.current) landOnRow(stageRef.current, no, toRow)
        return
      }
      const nextSearch = new URLSearchParams({ [SPEC_AT_PARAM]: no })
      if (toRow) nextSearch.set(SPEC_ROW_PARAM, toRow)
      const go = () =>
        navigate(
          { search: `?${nextSearch}` },
          { state: from ? { [SPEC_BACK_STATE]: from } : undefined },
        )
      move(next, go, isStill || next === page)
    },
  )

  /** 回首頁 */
  const handleHome = useMemoizedFn(() => {
    if (page) move(undefined, () => navigate({ search: "" }))
  })

  // 瀏覽器的上一頁、下一頁：先攔下來，過場裡再讓路由換過去
  useEventListener(
    "popstate",
    (event: PopStateEvent) => {
      const [path, nextSearch = ""] = window.location.hash.slice(1).split("?")
      const nextParams = new URLSearchParams(nextSearch)
      const next = findPage(nextParams.get(SPEC_AT_PARAM))
      if (path !== pathname) return
      isPopRef.current = next !== page || nextParams.get(SPEC_ROW_PARAM) !== row
      if (next === page) return
      event.stopImmediatePropagation()
      move(next, () =>
        navigate(
          { search: nextSearch && `?${nextSearch}` },
          { replace: true, state: event.state?.usr },
        ),
      )
    },
    { capture: true },
  )

  /** 從哪一節跳過來的 */
  const from = readSpecBackLabel(state)
  /** 頂列的返回：跳過來的回到原本那一節，其餘回首頁 */
  const handleBack = useMemoizedFn(() => (from ? navigate(-1) : handleHome()))

  return {
    page,
    pageIndex,
    from,
    stageRef,
    onOpen: handleOpen,
    onHome: handleHome,
    onBack: handleBack,
  }
}

export default useDeckRoute
