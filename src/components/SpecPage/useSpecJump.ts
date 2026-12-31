import {
  findSpecRow,
  getSpecBackLabel,
  readSpecBackLabel,
  SPEC_AT_PARAM,
  SPEC_BACK_BAR_GAP,
  SPEC_BACK_STATE,
  SPEC_CHAPTER_LAND_GAP,
  SPEC_LAND_FLASH,
  SPEC_LAND_FLASH_TIMING,
  SPEC_LANDED_ATTR,
  SPEC_REF_DIRECT_SCREENS,
  SPEC_REF_LAND_GAP,
  SPEC_ROW_LAND_RATIO,
  SPEC_ROW_PARAM,
} from "./constants"
import type { SpecJumpFrom } from "./types"
import { useMemoizedFn } from "ahooks"
import { useEffect, useRef, useState, type RefObject } from "react"
import { useLocation, useNavigate, useNavigationType } from "react-router-dom"

/** 同一章內跳過去之前的位置 */
type NearBack = {
  /** 跳的當下是哪一筆瀏覽紀錄 */
  key: string
  /** 從哪裡點的，寫在返回條上 */
  label: string
  /** 原本捲到哪 */
  top: number
  /** 點的是哪一列 */
  el?: Element | null
}

/**
 * 點參照跳到別的小節或某一列，回來按返回條或瀏覽器的上一頁。
 *
 * 一、每跳一次記一筆瀏覽紀錄，網址帶上小節編號與列名。
 *    瀏覽器的上一頁就能回去，網址貼給別人打開也直接到那裡
 * 二、落在一列時，那一列標起來，離開這筆瀏覽紀錄才拿掉。
 *    讀者不用在整張表裡找是哪一列
 * 三、跳走前記下原本捲到哪、點的是哪一列。
 *    回來時捲回原位，那一列亮一下
 * 四、指到同一章的不記瀏覽紀錄，只把那裡捲進來亮一下。
 *    原本的位置另外記著，返回條一樣回得去
 * 五、back 是返回條要寫的「從哪裡來」，沒有跳過就是 null
 *
 * mainRef → 規格內容的捲動容器
 */
const useSpecJump = (mainRef: RefObject<HTMLElement | null>) => {
  const location = useLocation()
  const navigate = useNavigate()
  const navigationType = useNavigationType()

  /** 同一章內跳過去之前的位置 */
  const [near, setNear] = useState<NearBack | null>(null)
  /** 讀者關掉返回條的那一筆瀏覽紀錄 */
  const [closedKey, setClosedKey] = useState<string>()
  /** 每一筆瀏覽紀錄離開時捲到哪、點的是哪一列 */
  const leftRef = useRef(
    new Map<string, { top: number; el?: Element | null }>(),
  )

  /** 網址上的小節編號與列名 */
  const params = new URLSearchParams(location.search)
  const at = params.get(SPEC_AT_PARAM)
  const row = params.get(SPEC_ROW_PARAM)
  /** 這一筆瀏覽紀錄是同一章內跳過來的 */
  const nearBack = near?.key === location.key ? near : null
  /** 這一筆瀏覽紀錄是從別章跳過來的，記著從哪裡來 */
  const farLabel = readSpecBackLabel(location.state)
  /** 返回條上寫的「從哪裡來」 */
  const back = nearBack?.label ?? (closedKey === location.key ? null : farLabel)

  // 瀏覽紀錄換了一筆 → 回到離開時的位置，或捲到網址上那一節、那一列
  useEffect(() => {
    const main = mainRef.current
    if (!main) return
    const left = leftRef.current.get(location.key)
    if (navigationType === "POP" && left) {
      main.scrollTo({ top: left.top })
      left.el?.animate(SPEC_LAND_FLASH, SPEC_LAND_FLASH_TIMING)
      return
    }
    const target = at && findSpecRow(main, at, row)
    if (!target) return
    const folded = target.closest("details")
    if (folded) folded.open = true
    const isRow = target.hasAttribute("data-row")
    // 這一章的第一個小節 → 從章標題開始露出來，不把標題切一半
    const chapter = target.closest<HTMLElement>("[data-no]")
    const isChapterStart = chapter?.querySelector("[data-item]") === target
    const anchor = isChapterStart && chapter ? chapter : target
    // 表格的一列放在上方三分之一，小節放在頂端
    // 有返回條時章標題再往下讓，不被它蓋住
    const chapterGap =
      SPEC_CHAPTER_LAND_GAP + (farLabel ? SPEC_BACK_BAR_GAP : 0)
    const itemGap = isChapterStart ? chapterGap : SPEC_REF_LAND_GAP
    const gap = isRow ? main.clientHeight * SPEC_ROW_LAND_RATIO : itemGap
    /** 停下來時該捲到哪 */
    const getLandTop = () =>
      main.scrollTop +
      anchor.getBoundingClientRect().top -
      main.getBoundingClientRect().top -
      gap
    const top = getLandTop()
    const isFar =
      Math.abs(top - main.scrollTop) >
      main.clientHeight * SPEC_REF_DIRECT_SCREENS
    main.scrollTo({ top, behavior: isFar ? "auto" : "smooth" })
    // 第一次打開時字體還沒到，載好後上面的內容會變矮 → 讀者還沒動就再對準一次
    if (document.fonts.status === "loading") {
      const landed = main.scrollTop
      document.fonts.ready.then(() => {
        if (Math.abs(main.scrollTop - landed) < 1)
          main.scrollTo({ top: getLandTop() })
      })
    }
    const mark = target.querySelector(".specSection-itemHead") ?? target
    mark.animate(SPEC_LAND_FLASH, SPEC_LAND_FLASH_TIMING)
    if (!isRow) return
    target.setAttribute(SPEC_LANDED_ATTR, "")
    return () => target.removeAttribute(SPEC_LANDED_ATTR)
  }, [location.key])

  /** 點參照 → 記下現在的位置 → 跳到那個小節，有指定列就到那一列 */
  const handleJump = useMemoizedFn(
    (no: string, from?: SpecJumpFrom, toRow?: string) => {
      const main = mainRef.current
      if (!main) return
      // 指到同一章 → 不算跳轉：不記瀏覽紀錄，只把那裡捲進來亮一下
      const target = findSpecRow(main, no, toRow ?? null)
      const chapter = from?.el?.closest("[data-no]")
      const label = getSpecBackLabel(from?.el)
      if (target && chapter && chapter === target.closest("[data-no]")) {
        // 連跳兩次 → 留著最早的那個位置
        if (!nearBack)
          setNear({
            key: location.key,
            label,
            top: main.scrollTop,
            el: from?.el,
          })
        const folded = target.closest("details")
        if (folded) folded.open = true
        const box = target.getBoundingClientRect()
        const view = main.getBoundingClientRect()
        const isSeen = box.top >= view.top && box.bottom <= view.bottom
        if (!isSeen) {
          target.scrollIntoView({ block: "center", behavior: "smooth" })
        }
        const mark = target.querySelector(".specSection-itemHead") ?? target
        mark.animate(SPEC_LAND_FLASH, SPEC_LAND_FLASH_TIMING)
        return
      }
      leftRef.current.set(location.key, { top: main.scrollTop, el: from?.el })
      const search = new URLSearchParams({ [SPEC_AT_PARAM]: no })
      if (toRow) search.set(SPEC_ROW_PARAM, toRow)
      navigate(
        { search: `?${search}` },
        { state: { [SPEC_BACK_STATE]: label } },
      )
    },
  )

  /** 按返回條 → 回到跳之前的位置，點的那一列亮一下 */
  const handleBack = useMemoizedFn(() => {
    if (!nearBack) return navigate(-1)
    mainRef.current?.scrollTo({ top: nearBack.top, behavior: "smooth" })
    nearBack.el?.animate(SPEC_LAND_FLASH, SPEC_LAND_FLASH_TIMING)
    setNear(null)
  })

  /** 關掉返回條 */
  const handleBackClose = useMemoizedFn(() => {
    if (nearBack) return setNear(null)
    setClosedKey(location.key)
  })

  return {
    back,
    onJump: handleJump,
    onBack: handleBack,
    onBackClose: handleBackClose,
  }
}

export default useSpecJump
