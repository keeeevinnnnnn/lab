import type { SpecBookShared } from "../../types"
import Section from "@/components/SpecPage/components/Section"
import { getSpecChapterScene } from "@/components/SpecPage/constants"
import { SpecContext } from "@/components/SpecPage/context"
import type {
  SpecContextValue,
  SpecPickFrom,
  SpecScene,
  SpecSection,
} from "@/components/SpecPage/types"
import { useMemoizedFn } from "ahooks"
import { useEffect, useMemo, useState, type ReactNode } from "react"

type ChapterProps<Scene extends string> = {
  /** 這一章的內容 */
  section: SpecSection<Scene>
  /** 第幾章，從 0 起算 */
  index: number
  /** 示意畫面可以切過去的情境 */
  scenes: SpecScene<Scene>[]
  /** 整頁進來時的情境，這一章有這張就先顯示它 */
  defaultScene?: Scene
  /** 各章共用的操作 */
  shared: SpecBookShared
  /** 狀態圖例的樣本 */
  samples?: Record<string, ReactNode>
  /** 給一個情境，畫出那張示意畫面 */
  renderScreen: (scene: Scene) => ReactNode
}

/** 讀本的一章：自己記正在顯示哪張畫面，畫面放在這一章的右半 */
const Chapter = <Scene extends string>({
  section,
  index,
  scenes,
  defaultScene,
  shared,
  samples,
  renderScreen,
}: ChapterProps<Scene>) => {
  /** 讀者在這一章點出來的畫面與出處，沒點過就是 null */
  const [shown, setShown] = useState<(SpecPickFrom & { scene: string }) | null>(
    null,
  )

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

  /** 這一章一開始顯示的畫面 */
  const startScene = useMemo(
    () => getSpecChapterScene(section, defaultScene)?.scene,
    [section, defaultScene],
  )
  /** 這一章現在顯示的畫面 */
  const scene = scenes.find(
    (item) => item.value === (shown?.scene ?? startScene),
  )?.value
  /** 這一章的示意畫面 */
  const aside = useMemo(
    () => scene && renderScreen(scene),
    [scene, renderScreen],
  )

  /** 點了帶畫面的規則或示意畫面上的鈕 → 這一章的畫面換過去；再點一次同一處 → 回到一開始那張 */
  const handlePick = useMemoizedFn((value: string, from?: SpecPickFrom) => {
    // 從示意畫面上的鈕點來的 → 出處還是原本那一節
    const no = from?.no ?? (from?.tap ? shown?.no : undefined)
    const isSame =
      !from?.tap &&
      value === shown?.scene &&
      no === shown.no &&
      from?.row === shown.row
    setShown(isSame ? null : { scene: value, no, row: from?.row })
  })

  /** 這一章的內容與畫面共用的狀態與操作 */
  const context = useMemo<SpecContextValue>(
    () => ({
      isBook: true,
      sceneKey: scene ?? null,
      echoKey: null,
      sourceNo: shown?.no,
      sourceRow: shown?.row,
      onPick: handlePick,
      onJump: shared.onJump,
      localRefs: shared.localRefs,
      index: shared.index,
      samples: samples ?? {},
      answers: {},
      onAnswer: () => undefined,
    }),
    [scene, shown, handlePick, shared, samples],
  )

  return (
    <SpecContext.Provider value={context}>
      <Section section={section} index={index} aside={aside} />
    </SpecContext.Provider>
  )
}

export default Chapter
