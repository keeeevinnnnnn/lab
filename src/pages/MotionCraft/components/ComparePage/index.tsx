import {
  DEMO_CARD_COPIED_MS,
  getMotionCraftCardPath,
  getMotionCraftDetailUrl,
  MOTION_CRAFT_VARIANT_PARAM,
} from "../../constants"
import { MOTION_CRAFT_DEMOS } from "../../demos"
import { startPageMorph } from "../../pageMorph"
import {
  type DetailReturnState,
  markDetailOpened,
} from "../../pageMorph/useDetailReturn"
import { buildMotionCraftDevNote } from "../../prompts"
import { COMPARE_PHONE_RING } from "./animations"
import CompareHead from "./components/CompareHead"
import Segment from "./components/Segment"
import TimeDock from "./components/TimeDock"
import WayGrid from "./components/WayGrid"
import WayPanel from "./components/WayPanel"
import {
  COMPARE_PHONE,
  COMPARE_RATE_OPTIONS,
  COMPARE_STEP_FAR_MS,
  COMPARE_STEP_MS,
  COMPARE_TIME_PARAM,
  parseCompareTime,
} from "./constants"
import styles from "./index.module.scss"
import type { ComparePageProps } from "./types"
import useComparePlayer from "./useComparePlayer"
import { useEventListener, useMemoizedFn, useMount, useTimeout } from "ahooks"
import { motion } from "framer-motion"
import { type MouseEvent, useMemo, useState } from "react"
import { useLocation, useNavigate, useSearchParams } from "react-router-dom"

/**
 * 對照頁：同一件的幾種做法同時播，停在同一刻一起比。
 * 每一件只要給做法、條件、畫面、時間表與動畫怎麼建立；播放、拖動、換條件、複製都在這裡
 */
const ComparePage = ({
  name,
  ways,
  conditions,
  Scene,
  getTiming,
  getDevText,
  getNote,
  build,
}: ComparePageProps) => {
  /** 換頁 */
  const navigate = useNavigate()
  /** 從哪裡來 */
  const location = useLocation()
  /** 網址上選的做法與條件 */
  const [searchParams, setSearchParams] = useSearchParams()
  /** 播放速度 */
  const [rate, setRate] = useState(COMPARE_RATE_OPTIONS[0].value)
  /** 剛複製過的是哪一個，空字串表示沒有 */
  const [copied, setCopied] = useState<"" | "link" | "dev">("")
  /** 點過幾次小格 */
  const [pickCount, setPickCount] = useState(0)

  /** 目前看第幾種，網址沒寫就看建議的那一種 */
  const wayIndex = useMemo(() => {
    const value = searchParams.get(MOTION_CRAFT_VARIANT_PARAM)
    const picked = ways.findIndex((item) => item.value === value)
    const suggested = ways.findIndex((item) => item.isSuggested)
    return picked < 0 ? Math.max(suggested, 0) : picked
  }, [searchParams, ways])
  /** 目前看的那一種 */
  const way = ways[wayIndex]
  /** 目前的條件，寫成網址參數的樣子；網址沒寫的用第一個選項 */
  const askQuery = new URLSearchParams(
    conditions.map(({ key, options }) => [
      key,
      options.find((option) => option.value === searchParams.get(key))?.value ??
        options[0].value,
    ]),
  ).toString()
  /** 每一組條件目前選了什麼 */
  const ask = useMemo(
    () => Object.fromEntries(new URLSearchParams(askQuery)),
    [askQuery],
  )
  /** 目前看哪一種做法、什麼條件 */
  const config = useMemo(() => ({ way: way.value, ask }), [way, ask])
  /** 目前那一種的說明，有幾句跟著條件換 */
  const notedWay = useMemo(
    () => ({ ...way, ...getNote?.(config) }),
    [way, config, getNote],
  )
  /** 每一種做法在目前條件下的時間 */
  const timings = useMemo(
    () => ways.map((item) => getTiming({ way: item.value, ask })),
    [ways, ask, getTiming],
  )
  /** 目前那一種的時間 */
  const timing = timings[wayIndex]
  /** 最慢的那一種播完要多久（ms） */
  const totalMs = Math.max(...timings.map((item) => item.endMs))

  /** 播放：狀態,接在畫面上的 ref,操作 */
  const {
    isPlaying,
    isHeld,
    isIntroOver,
    rootRef,
    timeRef,
    trackRef,
    headRef,
    nowRef,
    replay,
    togglePlay,
    seek,
    step,
    changeRate,
  } = useComparePlayer({
    ways,
    build,
    config,
    totalMs,
    // 最早離開的那一種要走的那一刻，其他幾種都還在半路上
    poseMs: Math.min(...timings.map((item) => item.poseMs)),
    startMs: parseCompareTime(searchParams.get(COMPARE_TIME_PARAM)),
  })

  // 打開時停在頁首，並記住看的是哪一件，回卡片頁時還原用
  useMount(() => {
    window.scrollTo(0, 0)
    markDetailOpened(name)
  })
  // 複製後過一下恢復原本的字
  useTimeout(() => setCopied(""), copied ? DEMO_CARD_COPIED_MS : undefined)

  /** 換做法或條件 → 寫進網址，不多一筆瀏覽紀錄 */
  const writeQuery = useMemoizedFn((next: Record<string, string>) =>
    setSearchParams(
      { [MOTION_CRAFT_VARIANT_PARAM]: way.value, ...ask, ...next },
      { replace: true, state: location.state },
    ),
  )
  /** 點某一格 → 左邊換成那一種；點的就是目前這一種就從頭播 */
  const handlePick = useMemoizedFn((value: string) => {
    setPickCount((count) => count + 1)
    if (value === way.value) return replay()
    writeQuery({ [MOTION_CRAFT_VARIANT_PARAM]: value })
  })
  /** 換速度 */
  const handleRate = useMemoizedFn((value: string) => {
    setRate(value)
    changeRate(Number(value))
  })
  /** 回到卡片：從站內來的退回上一頁，直接打開連結的換成單件頁 */
  const handleBack = useMemoizedFn(() =>
    startPageMorph({
      way: "out",
      name,
      onSwap: () => {
        if (location.state?.isFromCard) return navigate(-1)
        const state: DetailReturnState = { card: name, isReturn: true }
        navigate(getMotionCraftCardPath(name), { replace: true, state })
      },
    }),
  )
  /** 目前這一種、這個條件的網址；帶了哪一刻就停在那一刻，沒帶就打開從頭播 */
  const getUrl = (at?: number) =>
    getMotionCraftDetailUrl(name, {
      [MOTION_CRAFT_VARIANT_PARAM]: way.value,
      ...ask,
      ...(at !== undefined && {
        [COMPARE_TIME_PARAM]: String(Math.round(at)),
      }),
    })
  /** 點複製連結 → 停在某一刻就複製那一刻 */
  const handleCopyLink = useMemoizedFn(async () => {
    const at = isHeld ? nowRef.current : undefined
    await navigator.clipboard.writeText(getUrl(at))
    setCopied("link")
  })
  /** 點複製時間 → 這一種的完整時間表 */
  const handleCopyDev = useMemoizedFn(async () => {
    const title = MOTION_CRAFT_DEMOS.find((demo) => demo.name === name)?.title
    await navigator.clipboard.writeText(
      buildMotionCraftDevNote({
        title: `${title}：${way.label}`,
        body: getDevText(config),
        url: getUrl(),
      }),
    )
    setCopied("dev")
  })
  /** 用滑鼠點按鈕不搶焦點，空白鍵才會一直是播放暫停 */
  const handleMouseDown = useMemoizedFn((event: MouseEvent<HTMLElement>) => {
    const { target } = event
    if (target instanceof Element && target.closest("button"))
      event.preventDefault()
  })
  /** 鍵盤：空白鍵播放暫停、左右鍵走一點、數字鍵換做法、Esc 回卡片 */
  const handleKey = useMemoizedFn((event: KeyboardEvent) => {
    const { key, target } = event
    if (event.metaKey || event.ctrlKey || event.altKey) return
    if (key === "Escape") return handleBack()
    if (key === " ") {
      // 用鍵盤選到按鈕時，空白鍵是按那顆按鈕
      if (target instanceof Element && target.closest("button, a")) return
      event.preventDefault()
      return togglePlay()
    }
    if (key === "ArrowLeft" || key === "ArrowRight") {
      event.preventDefault()
      const distance = event.shiftKey ? COMPARE_STEP_FAR_MS : COMPARE_STEP_MS
      return step(key === "ArrowLeft" ? -distance : distance)
    }
    const picked = ways[Number(key) - 1]
    if (picked) handlePick(picked.value)
  })
  useEventListener("keydown", handleKey)

  return (
    <div
      ref={rootRef}
      className={styles.comparePage}
      onMouseDown={handleMouseDown}
    >
      <CompareHead
        name={name}
        count={ways.length}
        isIntroOver={isIntroOver}
        onBack={handleBack}
      />

      <main className="comparePage-main">
        {/* 大手機：選中的那一種 */}
        <div className="comparePage-phone" data-morph="phone">
          {/* 點了小格才有的外框 */}
          {pickCount > 0 && (
            <motion.span
              key={pickCount}
              className="comparePage-phoneRing"
              {...COMPARE_PHONE_RING}
            />
          )}
          <div className="comparePage-screen" data-scene={COMPARE_PHONE}>
            <Scene ask={ask} onPlay={replay} />
          </div>
        </div>

        {/* 條件 → 每一種做法 → 選中那一種的說明 */}
        <div className="comparePage-side" data-morph="side">
          <div className="comparePage-conditions">
            {conditions.map(({ key, label, options }) => (
              <div key={key} className="comparePage-condition">
                <span className="comparePage-label">{label}</span>
                <Segment
                  options={options}
                  value={ask[key]}
                  onChange={(value) => writeQuery({ [key]: value })}
                />
              </div>
            ))}
          </div>
          <WayGrid
            ways={ways}
            timings={timings}
            activeIndex={wayIndex}
            ask={ask}
            Scene={Scene}
            onPick={handlePick}
          />
          <WayPanel
            no={wayIndex + 1}
            way={notedWay}
            warning={timing.warning}
            isHeld={isHeld}
            copied={copied}
            onCopyLink={handleCopyLink}
            onCopyDev={handleCopyDev}
          />
        </div>
      </main>

      <TimeDock
        isPlaying={isPlaying}
        totalMs={totalMs}
        marks={timing.marks}
        rate={rate}
        timeRef={timeRef}
        trackRef={trackRef}
        headRef={headRef}
        onToggle={togglePlay}
        onSeek={seek}
        onRate={handleRate}
      />
    </div>
  )
}

export default ComparePage
