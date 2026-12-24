import {
  SPEC_BACK_ENTER,
  SPEC_NAV_GROUP_FOLD,
  SPEC_NAV_MOVE,
} from "./animations"
import CopyText from "./components/CopyText"
import NavChapter from "./components/NavChapter"
import SceneBar from "./components/SceneBar"
import Section from "./components/Section"
import {
  applySpecTheme,
  clearSpecTheme,
  formatSpecAnswers,
  getSpecChoices,
  getSpecLocalRefs,
  getSpecNavParts,
  getSpecNavRange,
  getSpecSceneSources,
  getSpecSource,
  readSpecLang,
  readSpecTheme,
  saveSpecLang,
  SPEC_JUMP_DIRECT_FROM,
  SPEC_NAV_FOLD_MS,
  startSpecSimplified,
} from "./constants"
import { SpecContext } from "./context"
import styles from "./index.module.scss"
import type {
  SpecContextValue,
  SpecLang,
  SpecPickFrom,
  SpecScene,
  SpecSection,
  SpecTheme,
} from "./types"
import useSpecItemSeen from "./useSpecItemSeen"
import useSpecJump from "./useSpecJump"
import LangToggle from "@/components/LangToggle"
import MotionButton from "@/components/MotionButton"
import Spotlight from "@/components/Spotlight"
import ThemeToggle from "@/components/ThemeToggle"
import { SHELL_ENTER_LEFT, SHELL_ENTER_RIGHT } from "@/constant/shellMotion"
import { useMemoizedFn, useTimeout } from "ahooks"
import clsx from "clsx"
import { AnimatePresence, motion } from "framer-motion"
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"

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
  /** 讀到哪一章 */
  const [activeNo, setActiveNo] = useState<string | undefined>(sections[0]?.no)
  /** 每一題選了哪個選項 */
  const [answers, setAnswers] = useState<Record<string, string>>({})
  /** 複製結果，空字串是還沒按或已還原 */
  const [copyResult, setCopyResult] = useState("")
  /** 目前的主題 */
  const [theme, setTheme] = useState<SpecTheme>(readSpecTheme)
  /** 目前的文字是繁體還是簡體 */
  const [lang, setLang] = useState<SpecLang>(readSpecLang)
  /** 右側這張畫面是從哪裡點過來的 */
  const [origin, setOrigin] = useState<SpecPickFrom | null>(null)
  /** 導覽裡打開的分類，進頁面只開第一個 */
  const [openGroups, setOpenGroups] = useState(() =>
    sections.flatMap((section) => section.group ?? []).slice(0, 1),
  )
  /** 規格內容的捲動區 */
  const mainRef = useRef<HTMLElement>(null)
  /** 章節導覽 */
  const navRef = useRef<HTMLElement>(null)
  /** 點了章節之後，讀者還沒自己捲動 */
  const jumpingRef = useRef(false)
  /** 章節導覽的選中底 */
  const layoutId = useId()
  /** 每一張畫面第一次出現在哪個小節 */
  const sceneSources = useMemo(() => getSpecSceneSources(sections), [sections])
  /** 右側不是進頁面時的那張畫面，而且知道是從哪裡點的 */
  const shownOrigin =
    sceneKey !== null && sceneKey !== defaultScene ? origin : null
  /** 這張畫面的出處 */
  const source = getSpecSource(sections, shownOrigin?.no)
  /** 出處那一節現在在哪 */
  const sourceSide = useSpecItemSeen(mainRef, source?.no)
  /** 參照跳轉：跳過去 & 回到剛才 */
  const { back, onJump, onBack } = useSpecJump(mainRef)
  /** 跳過來之前在讀的小節 */
  const backSource = getSpecSource(sections, back?.no)

  useTimeout(() => setCopyResult(""), copyResult ? 1500 : undefined)

  // 主題掛到 html，離開規格書就拿掉
  useLayoutEffect(() => {
    applySpecTheme(theme)
    return clearSpecTheme
  }, [theme])

  // 選了簡體 → 載入轉換字典 → 畫面上的字換成簡體；換回繁體或離開就還原
  useEffect(() => {
    saveSpecLang(lang)
    if (lang !== "cn") return
    let stop: (() => void) | undefined
    let isCancelled = false
    import("opencc-js/t2cn").then(({ Converter }) => {
      if (isCancelled) return
      stop = startSpecSimplified(Converter({ from: "tw", to: "cn" }))
    })
    return () => {
      isCancelled = true
      stop?.()
    }
  }, [lang])

  // 選中的章換了 → 導覽放不下時把它捲進來，分類剛展開的等展開完再對一次
  useEffect(() => {
    const reveal = () =>
      navRef.current
        ?.querySelector(".specPage-chapter--active")
        ?.scrollIntoView({ block: "nearest", behavior: "smooth" })
    reveal()
    const timer = window.setTimeout(reveal, SPEC_NAV_FOLD_MS)
    return () => window.clearTimeout(timer)
  }, [activeNo])

  useEffect(() => {
    const main = mainRef.current
    if (!main) return
    const chapters = Array.from(main.querySelectorAll("[data-no]"))
    const observer = new IntersectionObserver(
      (entries) => {
        // 點章節捲過去的途中，選中的就是點的那一章
        if (jumpingRef.current) return
        // 有章節進出判定線 → 取開頭已經過線的最後一章，往回捲時前一章不會再進場一次，不能只看誰剛進場
        const line = entries[0]?.rootBounds?.bottom
        if (line === undefined) return
        const reached = chapters.filter(
          (el) => el.getBoundingClientRect().top <= line,
        )
        const current = reached[reached.length - 1] ?? chapters[0]
        handleActivate(current?.getAttribute("data-no") ?? undefined)
      },
      { root: main, rootMargin: "-15% 0px -75% 0px" },
    )
    chapters.forEach((el) => observer.observe(el))
    // 讀者自己捲動 → 選中的改回跟著讀到哪
    const release = () => {
      jumpingRef.current = false
    }
    const inputs = ["wheel", "touchmove", "pointerdown", "keydown"]
    inputs.forEach((type) =>
      window.addEventListener(type, release, { passive: true }),
    )
    return () => {
      observer.disconnect()
      inputs.forEach((type) => window.removeEventListener(type, release))
    }
  }, [])

  /** 導覽照分類切成的幾段 */
  const navParts = useMemo(() => getSpecNavParts(sections), [sections])
  /** 這一頁有的小節編號 */
  const localRefs = useMemo(() => getSpecLocalRefs(sections), [sections])
  /** 要讀者決定的題數 */
  const choiceCount = useMemo(() => getSpecChoices(sections).length, [sections])
  const answeredCount = Object.keys(answers).length

  /** 點了帶畫面的規則或示意畫面上的鈕 → 切到那個情境，記下從哪裡點的 */
  const handlePick = useMemoizedFn((value: string, from?: SpecPickFrom) => {
    const scene = scenes.find((item) => item.value === value)
    if (!scene) return
    onPick(scene.value)
    // 從示意畫面上的鈕點來的 → 出處還是原本那一節
    const tapNo = from?.tap ? shownOrigin?.no : undefined
    setOrigin(
      from
        ? { no: from.no ?? tapNo ?? sceneSources.get(value), tap: from.tap }
        : null,
    )
  })

  /** 繁體與簡體互換 */
  const handleToggleLang = useMemoizedFn(() =>
    setLang((prev) => (prev === "cn" ? "tw" : "cn")),
  )

  /** 換成另一個主題 */
  const handleToggleTheme = useMemoizedFn(() =>
    setTheme((prev) => (prev === "dark" ? "light" : "dark")),
  )

  /** 讀到另一章 → 選中它，它的分類收著就打開 */
  const handleActivate = useMemoizedFn((no: string | undefined) => {
    if (no === activeNo) return
    const group = sections.find((section) => section.no === no)?.group
    setActiveNo(no)
    if (group && !openGroups.includes(group)) {
      setOpenGroups((prev) => [...prev, group])
    }
  })

  /** 點分類 → 展開或收起 */
  const handleToggleGroup = useMemoizedFn((group: string) =>
    setOpenGroups((prev) =>
      prev.includes(group)
        ? prev.filter((item) => item !== group)
        : [...prev, group],
    ),
  )

  /** 點章節 → 捲到那一章 */
  const handleJump = useMemoizedFn((no: string) => {
    const main = mainRef.current
    const target = main?.querySelector<HTMLElement>(`[data-no="${no}"]`)
    if (!main || !target) return
    const order = sections.map((section) => section.no)
    const from = order.indexOf(activeNo ?? "")
    const distance = Math.abs(order.indexOf(no) - from)
    jumpingRef.current = true
    handleActivate(no)
    main.scrollTo({
      top: target.offsetTop - 28,
      behavior: distance >= SPEC_JUMP_DIRECT_FROM ? "auto" : "smooth",
    })
  })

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
      onPick: handlePick,
      onJump,
      localRefs,
      samples: samples ?? {},
      answers,
      onAnswer: handleAnswer,
    }),
    [sceneKey, handlePick, onJump, localRefs, samples, answers, handleAnswer],
  )

  /** 導覽裡的一個章節 */
  const renderChapter = (section: SpecSection<Scene>) => (
    <MotionButton
      className={clsx(
        "specPage-chapter",
        section.no === activeNo && "specPage-chapter--active",
      )}
      onClick={() => handleJump(section.no)}
    >
      {section.no === activeNo && (
        <motion.span
          className="specPage-chapterBg"
          layoutId={layoutId}
          layoutDependency={activeNo}
          transition={SPEC_NAV_MOVE}
        />
      )}
      <Spotlight />
      <span className="specPage-chapterNo">{section.no}</span>
      <span className="specPage-chapterText">
        <span className="specPage-chapterName">{section.title}</span>
        <span
          className={clsx(
            "specPage-chapterChange",
            section.tone === "ask" && "specPage-chapterChange--ask",
          )}
        >
          {section.change}
        </span>
      </span>
    </MotionButton>
  )

  return (
    <div className={styles.specPage}>
      {/* 章節導覽：標題 → 章節 */}
      <motion.nav ref={navRef} className="specPage-nav" {...SHELL_ENTER_LEFT}>
        {/* 小字 & 繁簡、深淺切換 */}
        <div className="specPage-navTop">
          <span className="specPage-kicker">{kicker}</span>
          <div className="specPage-navToggles">
            <LangToggle lang={lang} onToggle={handleToggleLang} />
            <ThemeToggle
              theme={theme}
              skin="shell"
              onToggle={handleToggleTheme}
            />
          </div>
        </div>
        <h1 className="specPage-title">{title}</h1>
        <p className="specPage-lead">{lead}</p>
        <CopyText title={title} sections={sections} />

        {/* 章節：不進分類的直接列，進分類的收在分類底下 */}
        <div className="specPage-chapters">
          {navParts.map((part) => {
            const { group } = part
            const chapters = part.sections.map((section) => (
              <NavChapter key={section.no} section={section} onJump={onJump}>
                {renderChapter(section)}
              </NavChapter>
            ))
            if (!group) return chapters
            const isOpen = openGroups.includes(group)
            const isCurrent = part.sections.some(
              (section) => section.no === activeNo,
            )

            return (
              <div
                key={group}
                className={clsx(
                  "specPage-group",
                  isCurrent && "specPage-group--current",
                )}
              >
                {/* 分類名稱 & 章號範圍 */}
                <MotionButton
                  className={clsx(
                    "specPage-groupHead",
                    isOpen && "specPage-groupHead--open",
                    isCurrent && !isOpen && "specPage-groupHead--here",
                  )}
                  onClick={() => handleToggleGroup(group)}
                >
                  <i className="specPage-groupArrow" />
                  <span className="specPage-groupName">{group}</span>
                  <span className="specPage-groupRange">
                    {getSpecNavRange(part.sections)}
                  </span>
                </MotionButton>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="body"
                      className="specPage-groupFold"
                      {...SPEC_NAV_GROUP_FOLD}
                    >
                      <div className="specPage-groupBody">{chapters}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </motion.nav>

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

        {/* 回到剛才：點參照跳過來之後才有 */}
        <div className="specPage-back">
          <AnimatePresence>
            {back && (
              <motion.div
                key="back"
                className="specPage-backBox"
                {...SPEC_BACK_ENTER}
              >
                <MotionButton className="specPage-backBtn" onClick={onBack}>
                  <i className="specPage-backArrow" />
                  {backSource
                    ? `回到 ${backSource.no} ${backSource.title}`
                    : "回到剛才的位置"}
                </MotionButton>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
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
