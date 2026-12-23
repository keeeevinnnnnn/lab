import { SPEC_NAV_MOVE } from "./animations"
import Section from "./components/Section"
import {
  formatSpecAnswers,
  getSpecChoices,
  getSpecLocalRefs,
} from "./constants"
import { SpecContext } from "./context"
import styles from "./index.module.scss"
import type { SpecContextValue, SpecScene, SpecSection } from "./types"
import MotionButton from "@/components/MotionButton"
import Spotlight from "@/components/Spotlight"
import { SHELL_ENTER_LEFT, SHELL_ENTER_RIGHT } from "@/constant/shellMotion"
import { useMemoizedFn, useTimeout } from "ahooks"
import clsx from "clsx"
import { motion } from "framer-motion"
import {
  useEffect,
  useId,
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
  /** 規格內容的捲動區 */
  const mainRef = useRef<HTMLElement>(null)
  /** 點了章節之後，讀者還沒自己捲動 */
  const jumpingRef = useRef(false)
  /** 章節導覽的選中底 */
  const layoutId = useId()

  useTimeout(() => setCopyResult(""), copyResult ? 1500 : undefined)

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
        setActiveNo(current?.getAttribute("data-no") ?? undefined)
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

  /** 這一頁有的小節編號 */
  const localRefs = useMemo(() => getSpecLocalRefs(sections), [sections])
  /** 要讀者決定的題數 */
  const choiceCount = useMemo(() => getSpecChoices(sections).length, [sections])
  const answeredCount = Object.keys(answers).length
  /** 欄頭有情境鈕可以按 */
  const hasSceneButtons = scenes.some((scene) => !scene.isHidden)
  /** 右側不是進頁面時的那張畫面 */
  const canReset = defaultScene !== undefined && sceneKey !== defaultScene

  /** 點了帶畫面的規則 → 切到那個情境 */
  const handlePick = useMemoizedFn((value: string) => {
    const scene = scenes.find((item) => item.value === value)
    if (scene) onPick(scene.value)
  })

  /** 點章節 → 捲到那一章 */
  const handleJump = useMemoizedFn((no: string) => {
    const main = mainRef.current
    const target = main?.querySelector<HTMLElement>(`[data-no="${no}"]`)
    if (!main || !target) return
    jumpingRef.current = true
    setActiveNo(no)
    main.scrollTo({ top: target.offsetTop - 28, behavior: "smooth" })
  })

  /** 點參照 → 跳到那個小節，收著的先展開 */
  const handleJumpItem = useMemoizedFn((no: string) => {
    const target = mainRef.current?.querySelector<HTMLElement>(
      `[data-item="${no}"]`,
    )
    if (!target) return
    const folded = target.closest("details")
    if (folded) folded.open = true
    target.scrollIntoView({ block: "center", behavior: "smooth" })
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
      onJump: handleJumpItem,
      localRefs,
      samples: samples ?? {},
      answers,
      onAnswer: handleAnswer,
    }),
    [
      sceneKey,
      handlePick,
      handleJumpItem,
      localRefs,
      samples,
      answers,
      handleAnswer,
    ],
  )

  return (
    <div className={styles.specPage}>
      {/* 章節導覽：標題 → 章節 */}
      <motion.nav className="specPage-nav" {...SHELL_ENTER_LEFT}>
        <span className="specPage-kicker">{kicker}</span>
        <h1 className="specPage-title">{title}</h1>
        <p className="specPage-lead">{lead}</p>

        <div className="specPage-chapters">
          {sections.map((section) => (
            <MotionButton
              key={section.no}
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
          ))}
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
      </main>

      {/* 畫面側邊欄：情境與操作 → 示意畫面 */}
      <motion.aside className="specPage-sidebar" {...SHELL_ENTER_RIGHT}>
        <motion.div className="specPage-sidebarScroll" layoutScroll>
          <div className="specPage-top">
            <div className="specPage-topRow">
              <h2 className="specPage-topTitle">畫面</h2>
              {defaultScene !== undefined && (
                <MotionButton
                  className={clsx(
                    "specPage-reset",
                    canReset && "specPage-reset--on",
                  )}
                  onClick={() => onPick(defaultScene)}
                >
                  ↺ 回到起始畫面
                </MotionButton>
              )}
            </div>
            {hasSceneButtons && (
              <span className="specPage-topSub">
                點規則旁的「▸ 畫面」，或直接操作
              </span>
            )}

            {/* 情境鈕：有放進欄頭的情境才顯示 */}
            {hasSceneButtons && (
              <div className="specPage-scenes">
                {scenes.map(
                  (scene) =>
                    !scene.isHidden && (
                      <MotionButton
                        key={scene.value}
                        className={clsx(
                          "specPage-btn",
                          scene.value === sceneKey && "specPage-btn--main",
                        )}
                        onClick={() => onPick(scene.value)}
                      >
                        {scene.label}
                      </MotionButton>
                    ),
                )}
              </div>
            )}

            {actions && <div className="specPage-actions">{actions}</div>}
          </div>

          {/* 示意畫面 */}
          {children}
        </motion.div>
      </motion.aside>
    </div>
  )
}

export default SpecPage
