import Chapter from "./components/Chapter"
import GroupHead from "./components/GroupHead"
import styles from "./index.module.scss"
import type { SpecBookGroup, SpecBookOverview, SpecBookShared } from "./types"
import Back from "@/components/SpecPage/components/Back"
import Nav from "@/components/SpecPage/components/Nav"
import PeekContent from "@/components/SpecPage/components/PeekContent"
import {
  getSpecLocalRefs,
  getSpecNavParts,
  SPEC_OVERVIEW_NO,
} from "@/components/SpecPage/constants"
import { SpecContext } from "@/components/SpecPage/context"
import shell from "@/components/SpecPage/index.module.scss"
import { getSpecIndex } from "@/components/SpecPage/specIndex"
import type {
  SpecContextValue,
  SpecScene,
  SpecSection,
} from "@/components/SpecPage/types"
import useSpecActive from "@/components/SpecPage/useSpecActive"
import useSpecJump from "@/components/SpecPage/useSpecJump"
import useSpecPrefs from "@/components/SpecPage/useSpecPrefs"
import clsx from "clsx"
import { Fragment, useMemo, useRef, type ReactNode } from "react"

type SpecBookProps<Scene extends string> = {
  /** 標題上方小字 */
  kicker: string
  title: string
  /** 標題下方一行 */
  lead: string
  /** 規格內容 */
  sections: SpecSection<Scene>[]
  /** 示意畫面可以切過去的情境 */
  scenes: SpecScene<Scene>[]
  /** 整頁進來時的情境，有這張畫面的章先顯示它 */
  defaultScene?: Scene
  /** 放在第一章前面的總覽 */
  overview?: SpecBookOverview
  /** 每個分類的說明，key 是章的 group */
  groups?: Record<string, SpecBookGroup>
  /** 狀態圖例的樣本，key 對應 statuses 的 sample */
  samples?: Record<string, ReactNode>
  /** 給一個情境，畫出那張示意畫面 */
  renderScreen: (scene: Scene) => ReactNode
  /** 給小節編號，畫出整節自己畫的小節（isBoard） */
  renderBoard?: (no: string) => ReactNode
}

/**
 * 規格書頁外殼「讀本」：章節導覽 → 開頭總覽 → 一章一張大卡，這一章的示意畫面放在卡的右半。
 * 導覽、內容積木、跳轉、深淺與繁簡都沿用 SpecPage 的；頁面只給內容、情境與畫示意畫面的函數
 */
const SpecBook = <Scene extends string>({
  kicker,
  title,
  lead,
  sections,
  scenes,
  defaultScene,
  overview,
  groups,
  samples,
  renderScreen,
  renderBoard,
}: SpecBookProps<Scene>) => {
  /** 規格內容的捲動區 */
  const mainRef = useRef<HTMLElement>(null)
  /** 深淺與繁簡 */
  const prefs = useSpecPrefs()
  /** 讀到哪一章 & 點導覽捲過去 */
  const { activeNo, onSelect } = useSpecActive(
    mainRef,
    sections,
    undefined,
    overview && SPEC_OVERVIEW_NO,
  )
  /** 參照跳轉 */
  const { back, onJump, onBack, onBackClose } = useSpecJump(mainRef)

  /** 內容照分類切成的幾段 */
  const parts = useMemo(() => getSpecNavParts(sections), [sections])
  /** 各章共用的操作 */
  const shared = useMemo<SpecBookShared>(
    () => ({
      onJump,
      localRefs: getSpecLocalRefs(sections),
      index: getSpecIndex(sections),
      renderBoard,
      renderPeek: (target) => (
        <PeekContent target={target} sections={sections} />
      ),
    }),
    [onJump, sections, renderBoard],
  )
  /** 總覽裡用得到的操作，沒有示意畫面 */
  const overviewContext = useMemo<SpecContextValue>(
    () => ({
      isBook: true,
      sceneKey: null,
      echoKey: null,
      onPick: () => undefined,
      ...shared,
      samples: {},
      answers: {},
      onAnswer: () => undefined,
    }),
    [shared],
  )

  return (
    <div className={clsx(shell.specPage, styles.specBook)}>
      {/* 章節導覽 */}
      <Nav
        kicker={kicker}
        title={title}
        lead={lead}
        sections={sections}
        overview={overview}
        activeNo={activeNo}
        {...prefs}
        onSelect={onSelect}
        onJump={onJump}
      />

      {/* 規格內容：總覽 → 每個分類一道標題 → 每一章 */}
      <main ref={mainRef} className="specPage-main">
        {/* 返回條 */}
        <Back from={back} onBack={onBack} onClose={onBackClose} />

        {/* 總覽 */}
        {overview && (
          <SpecContext.Provider value={overviewContext}>
            <section className="specBook-overview" data-no={SPEC_OVERVIEW_NO}>
              <h2 className="specBook-overviewTitle">{overview.title}</h2>
              {overview.content}
            </section>
          </SpecContext.Provider>
        )}

        {parts.map((part) => (
          <Fragment key={part.sections[0]?.no}>
            {part.group && (
              <GroupHead
                name={part.group}
                sections={part.sections}
                group={groups?.[part.group]}
              />
            )}
            {part.sections.map((section) => (
              <Chapter
                key={section.no}
                section={section}
                index={sections.indexOf(section)}
                scenes={scenes}
                defaultScene={defaultScene}
                shared={shared}
                samples={samples}
                renderScreen={renderScreen}
              />
            ))}
          </Fragment>
        ))}
      </main>
    </div>
  )
}

export default SpecBook
