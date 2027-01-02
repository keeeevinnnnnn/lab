import { getSpecDeckPages, getSpecDeckZones } from "./chapters"
import Copy from "./components/Copy"
import Find from "./components/Find"
import type { FindOption } from "./components/Find/search"
import Head from "./components/Head"
import Home from "./components/Home"
import Spot from "./components/Spot"
import Stage from "./components/Stage"
import Strip from "./components/Strip"
import {
  getSpecDeckZoom,
  SPEC_DECK_ENTER_MS,
  SPEC_DECK_INERT,
} from "./constants"
import { passDeckClick } from "./deckMove"
import styles from "./index.module.scss"
import type {
  SpecDeckBrief,
  SpecDeckShared,
  SpecDeckThumb,
  SpecDeckWords,
} from "./types"
import useDeckRoute from "./useDeckRoute"
import useDeckSpot from "./useDeckSpot"
import PeekContent from "@/components/SpecPage/components/PeekContent"
import { getSpecLocalRefs } from "@/components/SpecPage/constants"
import type { SpecHandoff } from "@/components/SpecPage/handoff/types"
import { getSpecIndex } from "@/components/SpecPage/specIndex"
import type {
  SpecJumpFrom,
  SpecScene,
  SpecSection,
} from "@/components/SpecPage/types"
import useSpecPrefs from "@/components/SpecPage/useSpecPrefs"
import { useEventListener, useMemoizedFn, useTimeout } from "ahooks"
import { AnimatePresence } from "framer-motion"
import { useMemo, useState, type CSSProperties, type ReactNode } from "react"

type SpecDeckProps<Scene extends string> = {
  /** 首頁要寫的那幾句 */
  brief: SpecDeckBrief
  /** 規格內容 */
  sections: SpecSection<Scene>[]
  /** 示意畫面可以切過去的情境 */
  scenes?: SpecScene<Scene>[]
  /** 一打開時的情境，有這張畫面的章先放它 */
  defaultScene?: Scene
  /** 狀態圖例的樣本，key 對應 statuses 的 sample */
  samples?: Record<string, ReactNode>
  /** 給一個情境，畫出那張示意畫面；畫面本身標 data-shot="phone"、"panel" 或 "wide" */
  renderScreen?: (scene: Scene) => ReactNode
  /** 給小節編號，畫出整節自己畫的小節（isBoard） */
  renderBoard?: (no: string) => ReactNode
  /** 哪幾節有縮圖、怎麼畫 */
  thumb?: SpecDeckThumb
  /** 哪幾節先別動，小節卡上標琥珀點 */
  isStopNo?: (no: string) => boolean
  /** 換字的規格才有：可以找的字 */
  words?: SpecDeckWords
  /** 怎麼分給前端、後端、QA 各自的 AI，沒有就不放複製鈕 */
  handoff?: SpecHandoff
}

/**
 * 規格書頁外殼「大畫面」：首頁是一份清單加一個大畫面，打開後一節一頁。
 *
 * 頁面只給三樣：規格內容、首頁那幾句、畫示意圖的函數。
 * 清單、大畫面、頂列、找字、過場、深淺與繁簡都在這裡，內容積木沿用 SpecPage 的
 */
const SpecDeck = <Scene extends string>({
  brief,
  sections,
  scenes,
  defaultScene,
  samples,
  renderScreen,
  renderBoard,
  thumb,
  isStopNo,
  words,
  handoff,
}: SpecDeckProps<Scene>) => {
  /** 整頁放大幾倍 */
  const [zoom, setZoom] = useState(getSpecDeckZoom)
  /** 正在用滑鼠，不畫鍵盤的焦點框 */
  const [isMouse, setIsMouse] = useState(true)
  /** 開頁的動畫還沒播完 */
  const [isFresh, setIsFresh] = useState(true)
  /** 找字面板打開了 */
  const [isFinding, setIsFinding] = useState(false)

  const pages = useMemo(() => getSpecDeckPages(sections), [sections])
  const { theme, lang, onToggleTheme, onToggleLang } = useSpecPrefs()
  const { page, pageIndex, from, stageRef, onOpen, onHome, onBack } =
    useDeckRoute(pages)
  const at = page?.item.no
  const { spot, isMissing, onShow } = useDeckSpot(at, stageRef, words)

  useTimeout(() => setIsFresh(false), SPEC_DECK_ENTER_MS)
  useEventListener("resize", () => setZoom(getSpecDeckZoom()))
  useEventListener("click", passDeckClick, { capture: true })
  useEventListener("pointerdown", () => setIsMouse(true), { capture: true })

  /** 這一節有沒有縮圖 */
  const hasThumb = useMemoizedFn((no: string) => !!thumb?.getWidth(no))
  const zones = useMemo(
    () => getSpecDeckZones({ sections, brief, hasThumb, defaultScene }),
    [sections, brief, hasThumb, defaultScene],
  )
  const isOpened = !!page

  /** 給一個情境的名稱，畫出那張示意畫面 */
  const drawScreen = useMemoizedFn((value: string) => {
    const scene = scenes?.find((item) => item.value === value)
    return scene && renderScreen?.(scene.value)
  })

  /** 點參照 → 打開那一節，指到列的停在那一列 */
  const handleJump = useMemoizedFn(
    (no: string, jumpFrom?: SpecJumpFrom, row?: string) =>
      onOpen(no, { from: jumpFrom?.no, row }),
  )
  /** 每一頁共用的操作 */
  const shared = useMemo<SpecDeckShared>(
    () => ({
      onJump: handleJump,
      localRefs: getSpecLocalRefs(sections),
      index: getSpecIndex(sections),
      renderBoard,
      renderPeek: (target) => (
        <PeekContent target={target} sections={sections} />
      ),
    }),
    [handleJump, sections, renderBoard],
  )

  const handleOpen = useMemoizedFn((no: string) => onOpen(no))
  const handleFind = useMemoizedFn(() => setIsFinding(true))
  const handleFindClose = useMemoizedFn(() => setIsFinding(false))
  const handleSpotClose = useMemoizedFn(() => onShow(undefined))

  /** 點找到的地方 → 打開那一節，是字的就框起來 */
  const handleFindPick = useMemoizedFn(({ no, spot: next }: FindOption) => {
    handleFindClose()
    onShow(next)
    onOpen(no)
  })

  /** Esc 由外到裡：找字面板 → 框起來的字 → 原地打開的那一塊自己會收 → 回首頁 */
  const handleEscape = () => {
    if (isFinding) return handleFindClose()
    if (spot) return handleSpotClose()
    if (stageRef.current?.querySelector(".specPeek-inner")) return
    onHome()
  }

  // 找字、收起、左右鍵換節
  useEventListener(
    "keydown",
    (event: KeyboardEvent) => {
      const { key, target, metaKey, ctrlKey, altKey } = event
      if (key === "Tab" || key.startsWith("Arrow")) setIsMouse(false)
      const isTyping = target instanceof HTMLInputElement
      if ((key === "k" && (metaKey || ctrlKey)) || (key === "/" && !isTyping)) {
        event.preventDefault()
        return handleFind()
      }
      if (key === "Escape") return handleEscape()
      if (!page || isFinding || isTyping || metaKey || ctrlKey || altKey) return
      const step = { ArrowLeft: -1, ArrowRight: 1 }[key]
      const next = step && pages[pageIndex + step]
      if (next) onOpen(next.item.no, { isStill: true })
    },
    { target: document, capture: true },
  )

  return (
    <div
      className={styles.specDeck}
      style={{ "--deck-zoom": zoom } as CSSProperties}
      data-mouse={isMouse || undefined}
    >
      {/* 後面的房間 */}
      <i className={`specDeck-room${isOpened ? " specDeck-room--dim" : ""}`} />

      {/* 首頁：打開某一節時先不畫，排好的版面留著 */}
      <div
        className="specDeck-home"
        hidden={isOpened}
        {...(isOpened && SPEC_DECK_INERT)}
      >
        <Home
          brief={brief}
          zones={zones}
          chapterNo={page?.section.no}
          isActive={!isOpened && !isFinding}
          isFresh={isFresh}
          thumb={thumb}
          renderScreen={renderScreen && drawScreen}
          onOpen={handleOpen}
        />
      </div>

      {/* 打開後的一頁 & 底部的小節卡 */}
      {page && (
        <>
          <Stage
            key={at}
            ref={stageRef}
            page={page}
            hasThumb={hasThumb(page.item.no)}
            defaultScene={defaultScene}
            shared={shared}
            samples={samples}
            renderScreen={renderScreen && drawScreen}
          />
          <Strip
            pages={pages}
            page={page}
            thumb={thumb}
            isStopNo={isStopNo}
            onOpen={handleOpen}
          />
        </>
      )}

      {/* 頂列 */}
      <Head
        zones={zones}
        page={page}
        from={from}
        hasWords={!!words}
        theme={theme}
        lang={lang}
        copy={
          handoff && (
            <Copy
              key={at}
              handoff={handoff}
              title={brief.headline}
              sections={sections}
              index={shared.index}
              page={page}
              lang={lang}
            />
          )
        }
        onBack={onBack}
        onOpen={handleOpen}
        onFind={handleFind}
        onToggleTheme={onToggleTheme}
        onToggleLang={onToggleLang}
      />

      {/* 找到的字 */}
      <AnimatePresence>
        {spot && (
          <Spot
            key="spot"
            spot={spot}
            isMissing={isMissing}
            onClose={handleSpotClose}
          />
        )}
      </AnimatePresence>

      {/* 找字面板 */}
      <Find
        isOpen={isFinding}
        zones={zones}
        sections={sections}
        words={words?.list}
        lang={lang}
        onPick={handleFindPick}
        onClose={handleFindClose}
      />
    </div>
  )
}

export default SpecDeck
