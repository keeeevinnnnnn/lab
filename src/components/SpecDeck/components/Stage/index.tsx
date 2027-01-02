import { getSpecDeckStartScene } from "../../chapters"
import type { SpecDeckPage, SpecDeckShared } from "../../types"
import styles from "./index.module.scss"
import Section from "@/components/SpecPage/components/Section"
import { SpecContext } from "@/components/SpecPage/context"
import type {
  SpecContextValue,
  SpecPickFrom,
} from "@/components/SpecPage/types"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import {
  forwardRef,
  memo,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"

type StageProps = {
  page: SpecDeckPage
  /** 這一節自己有大圖，不放示意畫面 */
  hasThumb: boolean
  /** 一打開時的情境，這一章有這張就先放它 */
  defaultScene?: string
  /** 每一頁共用的操作 */
  shared: SpecDeckShared
  /** 狀態圖例的樣本 */
  samples?: Record<string, ReactNode>
  renderScreen?: (scene: string) => ReactNode
}

/** 打開後的一頁：這一章的說明 → 這一節的內容，有示意畫面時放在右半 */
const Stage = memo(
  forwardRef<HTMLDivElement, StageProps>(
    (
      { page, hasThumb, defaultScene, shared, samples, renderScreen },
      stageRef,
    ) => {
      const { section, item, more } = page

      /** 讀者點出來的畫面與出處，沒點過就是 null */
      const [shown, setShown] = useState<
        (SpecPickFrom & { scene: string }) | null
      >(null)

      // 點出來的畫面只陪著那一列的章：那一列捲出畫面 → 換回一開始那張
      useEffect(() => {
        if (!section.isSceneLocal || !shown?.row) return
        const row = document.getElementById(shown.row)
        if (!row) return
        const observer = new IntersectionObserver(([entry]) => {
          if (entry && !entry.isIntersecting) setShown(null)
        })
        observer.observe(row)
        return () => observer.disconnect()
      }, [section, shown])

      /** 現在放哪張示意畫面 */
      const scene =
        shown?.scene ?? getSpecDeckStartScene(page, hasThumb, defaultScene)
      const aside = useMemo(
        () => scene && renderScreen?.(scene),
        [scene, renderScreen],
      )
      /** 這一節排第一，跟在後面的是收著的舊規則 */
      const items = useMemo(
        () => [{ ...item, isLegacy: false }, ...more],
        [item, more],
      )

      /** 點了帶畫面的規則或示意畫面上的鈕 → 畫面換過去；再點一次同一處 → 回到一開始那張 */
      const handlePick = useMemoizedFn((value: string, from?: SpecPickFrom) => {
        // 從示意畫面上的鈕點來的，出處還是原本那一節
        const no = from?.no ?? (from?.tap ? shown?.no : undefined)
        const isSame =
          !from?.tap &&
          value === shown?.scene &&
          no === shown.no &&
          from?.row === shown.row
        setShown(isSame ? null : { scene: value, no, row: from?.row })
      })

      /** 內容與示意畫面共用的狀態與操作 */
      const context = useMemo<SpecContextValue>(
        () => ({
          isBook: true,
          sceneKey: scene ?? null,
          echoKey: null,
          sourceNo: shown?.no,
          sourceRow: shown?.row,
          onPick: handlePick,
          ...shared,
          samples: samples ?? {},
        }),
        [scene, shown, handlePick, shared, samples],
      )

      return (
        <SpecContext.Provider value={context}>
          <div
            ref={stageRef}
            className={clsx(styles.deckStage, "specPage-main")}
            data-deck-part="page"
          >
            <div
              className={clsx("deckStage-in", aside && "deckStage-in--split")}
            >
              <div className="deckStage-main">
                {/* 整節都是舊規則 */}
                {item.isLegacy && (
                  <p className="deckStage-note">已經上線，這次不動</p>
                )}
                <Section summary={section.summary} items={items} />
              </div>
              {/* 示意畫面：有才顯示 */}
              {aside && (
                <aside className="deckStage-aside specPage-screen">
                  {aside}
                </aside>
              )}
            </div>
          </div>
        </SpecContext.Provider>
      )
    },
  ),
)

Stage.displayName = "Stage"

export default Stage
