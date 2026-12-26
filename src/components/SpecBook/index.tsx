import Chapter from "./components/Chapter"
import GroupHead from "./components/GroupHead"
import styles from "./index.module.scss"
import type { SpecBookGroup, SpecBookShared } from "./types"
import Back from "@/components/SpecPage/components/Back"
import Nav from "@/components/SpecPage/components/Nav"
import {
  getSpecLocalRefs,
  getSpecNavParts,
} from "@/components/SpecPage/constants"
import shell from "@/components/SpecPage/index.module.scss"
import { getSpecIndex } from "@/components/SpecPage/specIndex"
import type { SpecScene, SpecSection } from "@/components/SpecPage/types"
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
  /** 每個分類的說明，key 是章的 group */
  groups?: Record<string, SpecBookGroup>
  /** 狀態圖例的樣本，key 對應 statuses 的 sample */
  samples?: Record<string, ReactNode>
  /** 給一個情境，畫出那張示意畫面 */
  renderScreen: (scene: Scene) => ReactNode
}

/**
 * 規格書頁外殼「讀本」：章節導覽 → 一章一張大卡，這一章的示意畫面放在卡的右半。
 * 導覽、內容積木、跳轉、深淺與繁簡都沿用 SpecPage 的；頁面只給內容、情境與畫示意畫面的函數
 */
const SpecBook = <Scene extends string>({
  kicker,
  title,
  lead,
  sections,
  scenes,
  defaultScene,
  groups,
  samples,
  renderScreen,
}: SpecBookProps<Scene>) => {
  /** 規格內容的捲動區 */
  const mainRef = useRef<HTMLElement>(null)
  /** 深淺與繁簡 */
  const prefs = useSpecPrefs()
  /** 讀到哪一章 & 點導覽捲過去 */
  const { activeNo, onSelect } = useSpecActive(mainRef, sections)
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
    }),
    [onJump, sections],
  )

  return (
    <div className={clsx(shell.specPage, styles.specBook)}>
      {/* 章節導覽 */}
      <Nav
        kicker={kicker}
        title={title}
        lead={lead}
        sections={sections}
        activeNo={activeNo}
        {...prefs}
        onSelect={onSelect}
        onJump={onJump}
      />

      {/* 規格內容：每個分類一道標題 → 每一章 */}
      <main ref={mainRef} className="specPage-main">
        {/* 返回條 */}
        <Back from={back} onBack={onBack} onClose={onBackClose} />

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
