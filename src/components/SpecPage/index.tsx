import Nav from "./components/Nav"
import SceneBar from "./components/SceneBar"
import Section from "./components/Section"
import {
  getSpecChapterScene,
  getSpecChoices,
  getSpecLocalRefs,
  getSpecSceneSources,
  getSpecSource,
} from "./constants"
import { SpecContext } from "./context"
import styles from "./index.module.scss"
import { formatSpecAnswers } from "./specAnswers"
import type {
  SpecContextValue,
  SpecPickFrom,
  SpecScene,
  SpecSection,
} from "./types"
import useSpecActive from "./useSpecActive"
import useSpecItemSeen from "./useSpecItemSeen"
import useSpecJump from "./useSpecJump"
import useSpecPrefs from "./useSpecPrefs"
import MotionButton from "@/components/MotionButton"
import { SHELL_ENTER_RIGHT } from "@/constant/shellMotion"
import { useMemoizedFn, useTimeout } from "ahooks"
import { motion } from "framer-motion"
import { useMemo, useRef, useState, type ReactNode } from "react"

type SpecPageProps<Scene extends string> = {
  /** 標題上方小字 */
  kicker: string
  title: string
  /** 標題下方一行 */
  lead: string
  /** 規格內容 */
  sections: SpecSection<Scene>[]
  /** 右側畫面可以切過去的情境 */
  scenes: SpecScene<Scene>[]
  /** 右側畫面目前的情境，手動操作過就是 null */
  sceneKey: Scene | null
  /** 切到某個情境 */
  onPick: (value: Scene) => void
  /** 進頁面時的情境，有給欄頭才會出現「回到起始畫面」 */
  defaultScene?: Scene
  /** 狀態圖例的樣本，key 對應 statuses 的 sample */
  samples?: Record<string, ReactNode>
  /** 欄頭情境鈕下面的操作鈕，按鈕用 specPage-btn */
  actions?: ReactNode
  /** 右側的示意畫面 */
  children: ReactNode
}

/**
 * 規格書頁外殼：章節導覽 → 規格內容 → 會跟著規則換的畫面。
 * 用在每一份規格書頁，頁面只給內容、情境與示意畫面
 */
const SpecPage = <Scene extends string>({
  kicker,
  title,
  lead,
  sections,
  scenes,
  sceneKey,
  onPick,
  defaultScene,
  samples,
  actions,
  children,
}: SpecPageProps<Scene>) => {
  /** 每一題選了哪個選項 */
  const [answers, setAnswers] = useState<Record<string, string>>({})
  /** 複製結果，空字串是還沒按或已還原 */
  const [copyResult, setCopyResult] = useState("")
  /** 右側這張畫面是從哪裡點過來的 */
  const [origin, setOrigin] = useState<SpecPickFrom | null>(null)
  /** 規格內容的捲動區 */
  const mainRef = useRef<HTMLElement>(null)
  /** 深淺與繁簡 */
  const prefs = useSpecPrefs()
  /** 每一張畫面第一次出現在哪個小節 */
  const sceneSources = useMemo(() => getSpecSceneSources(sections), [sections])
  /** 右側不是進頁面時的那張畫面，而且知道是從哪裡點的 */
  const shownOrigin =
    sceneKey !== null && sceneKey !== defaultScene ? origin : null
  /** 這張畫面的出處 */
  const source = getSpecSource(sections, shownOrigin?.no)
  /** 讀者是從哪個小節點出這張畫面的；跟著章節自動換的不算 */
  const sourceNo = shownOrigin?.isAuto ? undefined : shownOrigin?.no
  /** 出處那一節現在在哪 */
  const sourceSide = useSpecItemSeen(mainRef, source?.no)
  /** 參照跳轉 */
  const { onJump } = useSpecJump(mainRef)

  useTimeout(() => setCopyResult(""), copyResult ? 1500 : undefined)

  /** 這一頁有的小節編號 */
  const localRefs = useMemo(() => getSpecLocalRefs(sections), [sections])
  /** 要讀者決定的題數 */
  const choiceCount = useMemo(() => getSpecChoices(sections).length, [sections])
  const answeredCount = Object.keys(answers).length

  /** 點了帶畫面的規則或示意畫面上的鈕 → 切到那個情境，記下從哪裡點的 */
  const handlePick = useMemoizedFn((value: string, from?: SpecPickFrom) => {
    const scene = scenes.find((item) => item.value === value)
    if (!scene) return
    // 右側已經是這一張，只是從別的小節或別的列點的 → 畫面不動，出處改成這裡
    const isElsewhere =
      from?.no !== sourceNo || (!!from?.row && from.row !== shownOrigin?.row)
    if (value === sceneKey && from?.no && isElsewhere) {
      return setOrigin({ no: from.no, row: from.row })
    }
    onPick(scene.value)
    // 從示意畫面上的鈕點來的 → 出處還是原本那一節
    const tapNo = from?.tap ? shownOrigin?.no : undefined
    setOrigin(
      from
        ? {
            no: from.no ?? tapNo ?? sceneSources.get(value),
            tap: from.tap,
            row: from.row,
          }
        : null,
    )
  })

  /** 讀到另一章 → 右側換成這一章的畫面 */
  const handleEnter = useMemoizedFn((no: string | undefined) => {
    const section = sections.find((item) => item.no === no)
    // 這一章沒有畫面，或右側這張本來就是從這一章點的 → 不換
    const next = section && getSpecChapterScene(section, defaultScene)
    const scene = scenes.find((item) => item.value === next?.scene)
    if (!next || !scene || source?.chapterNo === no) return
    if (scene.value !== sceneKey) onPick(scene.value)
    setOrigin({ no: next.no, isAuto: true })
  })

  /** 讀到哪一章 & 點導覽捲過去 */
  const { activeNo, onSelect } = useSpecActive(mainRef, sections, handleEnter)

  /** 選某一題的選項，再點一次取消 */
  const handleAnswer = useMemoizedFn((id: string, value: string) =>
    setAnswers((prev) => {
      const { [id]: picked, ...rest } = prev
      return picked === value ? rest : { ...rest, [id]: value }
    }),
  )

  /** 點複製 → 每一題的決定寫進剪貼簿 */
  const handleCopy = useMemoizedFn(async () => {
    try {
      await navigator.clipboard.writeText(
        formatSpecAnswers(title, sections, answers),
      )
      setCopyResult("已複製")
    } catch {
      setCopyResult("複製失敗")
    }
  })

  /** 規格內容各處共用的狀態與操作 */
  const context = useMemo<SpecContextValue>(
    () => ({
      sceneKey,
      echoKey: null,
      sourceNo,
      sourceRow: shownOrigin?.row,
      onPick: handlePick,
      onJump,
      localRefs,
      samples: samples ?? {},
      answers,
      onAnswer: handleAnswer,
    }),
    [
      sceneKey,
      sourceNo,
      shownOrigin?.row,
      handlePick,
      onJump,
      localRefs,
      samples,
      answers,
      handleAnswer,
    ],
  )

  return (
    <div className={styles.specPage}>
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

      {/* 規格內容：每一章 → 決定列 */}
      <main ref={mainRef} className="specPage-main">
        <SpecContext.Provider value={context}>
          {sections.map((section, index) => (
            <Section key={section.no} section={section} index={index} />
          ))}
        </SpecContext.Provider>

        {/* 決定列：有要讀者決定的題目才顯示 */}
        {choiceCount > 0 && (
          <div className="specPage-answers">
            <span className="specPage-answersCount">
              已決定 {answeredCount}／{choiceCount}
            </span>
            <span className="specPage-answersHint">沒選的會列成「未決定」</span>
            <MotionButton
              className="specPage-btn specPage-btn--main"
              onClick={handleCopy}
            >
              {copyResult || "複製我的決定"}
            </MotionButton>
          </div>
        )}
      </main>

      {/* 畫面側邊欄：情境與操作 → 示意畫面 */}
      <motion.aside className="specPage-sidebar" {...SHELL_ENTER_RIGHT}>
        <motion.div className="specPage-sidebarScroll" layoutScroll>
          <SceneBar
            scenes={scenes}
            sceneKey={sceneKey}
            defaultScene={defaultScene}
            source={source}
            sourceSide={sourceSide}
            tap={shownOrigin?.tap}
            actions={actions}
            onPick={handlePick}
            onJump={onJump}
          />

          {/* 示意畫面 */}
          <SpecContext.Provider value={context}>
            <div className="specPage-screen">{children}</div>
          </SpecContext.Provider>
        </motion.div>
      </motion.aside>
    </div>
  )
}

export default SpecPage
