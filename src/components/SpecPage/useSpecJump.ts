import {
  readSpecJumpBack,
  SPEC_AT_PARAM,
  SPEC_BACK_HIDE_SCREENS,
  SPEC_LAND_FLASH,
  SPEC_LAND_FLASH_TIMING,
  SPEC_REF_DIRECT_SCREENS,
  SPEC_REF_LAND_GAP,
} from "./constants"
import type { SpecJumpFrom } from "./types"
import { useMemoizedFn } from "ahooks"
import { useEffect, useRef, useState, type RefObject } from "react"
import { useLocation, useNavigate, useNavigationType } from "react-router-dom"

/**
 * 點參照跳到別的小節，而且回得來。
 *
 * 一、每跳一次記一筆瀏覽紀錄，網址帶上小節編號。
 *    瀏覽器的上一頁就能回去，網址貼給別人打開也直接到那一節
 * 二、跳走前記下原本捲到哪、點的是哪一列。
 *    回來時捲回原位，那一列亮一下
 * 三、跳過去之後給一顆「回到剛才」。
 *    讀者自己捲遠了就收掉
 *
 * mainRef → 中間欄的捲動容器
 */
const useSpecJump = (mainRef: RefObject<HTMLElement | null>) => {
  const location = useLocation()
  const navigate = useNavigate()
  const navigationType = useNavigationType()

  /** 讀者已經捲遠、不用再給「回到剛才」的那一筆瀏覽紀錄 */
  const [dismissedKey, setDismissedKey] = useState<string>()
  /** 每一筆瀏覽紀錄離開時捲到哪、點的是哪一列 */
  const leftRef = useRef(
    new Map<string, { top: number; el?: Element | null }>(),
  )
  /** 這次跳過去的落點 */
  const landTopRef = useRef<number>()

  /** 網址上的小節編號 */
  const at = new URLSearchParams(location.search).get(SPEC_AT_PARAM)
  /** 跳過來之前在讀哪，不是跳過來的就沒有 */
  const jumpBack = readSpecJumpBack(location.state)
  /** 「回到剛才」要不要顯示 */
  const back = dismissedKey === location.key ? undefined : jumpBack

  // 瀏覽紀錄換了一筆 → 回到離開時的位置，或捲到網址上那一節
  useEffect(() => {
    const main = mainRef.current
    if (!main) return
    const left = leftRef.current.get(location.key)
    if (navigationType === "POP" && left) {
      landTopRef.current = undefined
      main.scrollTo({ top: left.top })
      left.el?.animate(SPEC_LAND_FLASH, SPEC_LAND_FLASH_TIMING)
      return
    }
    const target = at && main.querySelector<HTMLElement>(`[data-item="${at}"]`)
    if (!target) return
    const folded = target.closest("details")
    if (folded) folded.open = true
    // 還沒進場的面板位置偏下，扣掉才是它落定後的位置
    const shift = new DOMMatrix(getComputedStyle(target).transform).m42
    const offset =
      target.getBoundingClientRect().top -
      shift -
      main.getBoundingClientRect().top
    // 表格的一列放在畫面中間，小節放在頂端
    const gap =
      target instanceof HTMLTableRowElement
        ? main.clientHeight / 2
        : SPEC_REF_LAND_GAP
    const top = main.scrollTop + offset - gap
    const isFar =
      Math.abs(top - main.scrollTop) >
      main.clientHeight * SPEC_REF_DIRECT_SCREENS
    landTopRef.current = top
    main.scrollTo({ top, behavior: isFar ? "auto" : "smooth" })
    const mark = target.querySelector(".specSection-itemHead") ?? target
    mark.animate(SPEC_LAND_FLASH, SPEC_LAND_FLASH_TIMING)
  }, [location.key])

  // 跳過去之後讀者自己捲遠了 →「回到剛才」收掉
  useEffect(() => {
    const main = mainRef.current
    if (!main || !jumpBack || dismissedKey === location.key) return
    const check = () => {
      const landTop = landTopRef.current
      if (landTop === undefined) return
      const limit = main.clientHeight * SPEC_BACK_HIDE_SCREENS
      if (Math.abs(main.scrollTop - landTop) > limit)
        setDismissedKey(location.key)
    }
    main.addEventListener("scroll", check, { passive: true })
    return () => main.removeEventListener("scroll", check)
  }, [location.key, dismissedKey])

  /** 點參照 → 記下現在的位置 → 跳到那個小節 */
  const handleJump = useMemoizedFn((no: string, from?: SpecJumpFrom) => {
    const main = mainRef.current
    if (!main) return
    leftRef.current.set(location.key, { top: main.scrollTop, el: from?.el })
    navigate(
      { search: `?${SPEC_AT_PARAM}=${no}` },
      { state: { specFrom: { no: from?.no } } },
    )
  })

  /** 點「回到剛才」→ 回上一筆瀏覽紀錄 */
  const handleBack = useMemoizedFn(() => navigate(-1))

  return { back, onJump: handleJump, onBack: handleBack }
}

export default useSpecJump
