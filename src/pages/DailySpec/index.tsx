import { DAILY_SPEC_NAV_MOVE } from "./animations"
import Screen from "./components/Screen"
import Section from "./components/Section"
import {
  DAILY_SPEC_DEFAULT_SCENE,
  DAILY_SPEC_SCENES,
  getDailySpecSceneState,
  settleDailySpecDeposit,
  submitDailySpecDeposit,
} from "./constants"
import { DAILY_SPEC_SECTIONS } from "./content"
import styles from "./index.module.scss"
import type { DailySpecSceneKey } from "./types"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { motion } from "framer-motion"
import { useEffect, useRef, useState } from "react"

/** 規格書示意頁：章節導覽 → 規格內容 → 會跟著規則換的畫面 */
const DailySpec = () => {
  /** 右側畫面目前的情境，手動操作過就是 null */
  const [sceneKey, setSceneKey] = useState<DailySpecSceneKey | null>(
    DAILY_SPEC_DEFAULT_SCENE,
  )
  /** 示意畫面的狀態 */
  const [state, setState] = useState(() =>
    getDailySpecSceneState(DAILY_SPEC_DEFAULT_SCENE),
  )
  /** 讀到哪一章 */
  const [activeNo, setActiveNo] = useState<string | undefined>(
    DAILY_SPEC_SECTIONS[0]?.no,
  )
  /** 規格內容的捲動區 */
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const main = mainRef.current
    if (!main) return
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.find((item) => item.isIntersecting)
        if (entry instanceof IntersectionObserverEntry)
          setActiveNo(entry.target.getAttribute("data-no") ?? undefined)
      },
      { root: main, rootMargin: "-15% 0px -75% 0px" },
    )
    main.querySelectorAll("[data-no]").forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  const hasPending = state.used.includes("pending")
  const canSubmit = submitDailySpecDeposit(state) !== state

  /** 切到某個情境 */
  const handlePick = useMemoizedFn((value: DailySpecSceneKey) => {
    setSceneKey(value)
    setState(getDailySpecSceneState(value))
  })

  /** 勾券送出一筆 */
  const handleSubmit = useMemoizedFn(() => {
    setSceneKey(null)
    setState(submitDailySpecDeposit)
  })

  /** 最早那一筆處理中的入帳成功 */
  const handleSuccess = useMemoizedFn(() => {
    setSceneKey(null)
    setState((prev) => settleDailySpecDeposit(prev, "success"))
  })

  /** 最早那一筆處理中的沒領到獎 */
  const handleFail = useMemoizedFn(() => {
    setSceneKey(null)
    setState((prev) => settleDailySpecDeposit(prev, "failed"))
  })

  /** 過了 00:00 → 回到今天還沒存 */
  const handleNextDay = useMemoizedFn(() => handlePick("fresh"))

  /** 點章節 → 捲到那一章 */
  const handleJump = useMemoizedFn((no: string) => {
    const main = mainRef.current
    const target = main?.querySelector<HTMLElement>(`[data-no="${no}"]`)
    if (!main || !target) return
    if (main.scrollHeight > main.clientHeight)
      return main.scrollTo({ top: target.offsetTop - 28, behavior: "smooth" })
    window.scrollTo({
      top: target.getBoundingClientRect().top + window.scrollY - 16,
      behavior: "smooth",
    })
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

  return (
    <div className={styles.dailySpec}>
      {/* 章節導覽：標題 → 章節 */}
      <nav className="dailySpec-nav">
        <span className="dailySpec-kicker">規格書 · 第二期</span>
        <h1 className="dailySpec-title">每日存款活動</h1>
        <p className="dailySpec-lead">4 · 前台會看到什麼</p>

        <div className="dailySpec-chapters">
          {DAILY_SPEC_SECTIONS.map((section) => (
            <MotionButton
              key={section.no}
              className={clsx(
                "dailySpec-chapter",
                section.no === activeNo && "dailySpec-chapter--active",
              )}
              onClick={() => handleJump(section.no)}
            >
              {section.no === activeNo && (
                <motion.span
                  className="dailySpec-chapterBg"
                  layoutId="dailySpecChapter"
                  transition={DAILY_SPEC_NAV_MOVE}
                />
              )}
              <span className="dailySpec-chapterNo">{section.no}</span>
              <span className="dailySpec-chapterText">
                <span className="dailySpec-chapterName">{section.title}</span>
                <span className="dailySpec-chapterChange">
                  {section.change}
                </span>
              </span>
            </MotionButton>
          ))}
        </div>
      </nav>

      {/* 規格內容 */}
      <main ref={mainRef} className="dailySpec-main">
        {DAILY_SPEC_SECTIONS.map((section) => (
          <Section
            key={section.no}
            section={section}
            sceneKey={sceneKey}
            onPick={handlePick}
            onJump={handleJumpItem}
          />
        ))}
      </main>

      {/* 畫面側邊欄：情境與操作 → 示意畫面 */}
      <aside className="dailySpec-sidebar">
        <motion.div className="dailySpec-sidebarScroll" layoutScroll>
          <div className="dailySpec-top">
            <h2 className="dailySpec-topTitle">畫面</h2>
            <span className="dailySpec-topSub">
              點規則旁的「▸ 畫面」，或直接操作
            </span>

            <div className="dailySpec-scenes">
              {DAILY_SPEC_SCENES.map((scene) => (
                <MotionButton
                  key={scene.value}
                  className={clsx(
                    "dailySpec-btn",
                    scene.value === sceneKey && "dailySpec-btn--main",
                  )}
                  onClick={() => handlePick(scene.value)}
                >
                  {scene.label}
                </MotionButton>
              ))}
            </div>

            <div className="dailySpec-actions">
              <MotionButton
                className="dailySpec-btn"
                disabled={!canSubmit}
                onClick={handleSubmit}
              >
                勾券送出一筆
              </MotionButton>
              <MotionButton
                className="dailySpec-btn"
                disabled={!hasPending}
                onClick={handleSuccess}
              >
                入帳成功
              </MotionButton>
              <MotionButton
                className="dailySpec-btn"
                disabled={!hasPending}
                onClick={handleFail}
              >
                沒領到獎
              </MotionButton>
              <MotionButton className="dailySpec-btn" onClick={handleNextDay}>
                過了 00:00
              </MotionButton>
            </div>
          </div>

          <Screen state={state} />
        </motion.div>
      </aside>
    </div>
  )
}

export default DailySpec
