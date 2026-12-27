import { getMotionCraftDemoMeta, MOTION_CRAFT_DEMOS } from "../../demos"
import useDetailReturn from "../../pageMorph/useDetailReturn"
import { DemoCardMetaContext } from "../DemoCard"
import styles from "./index.module.scss"
import Spotlight from "@/components/Spotlight"
import ThemeToggle from "@/components/ThemeToggle"
import { SHELL_ENTER_MAIN } from "@/constant/shellMotion"
import useLabTheme from "@/hooks/useLabTheme"
import { motion } from "framer-motion"
import { useMemo } from "react"
import { Link, Navigate, useParams } from "react-router-dom"

/** 單件頁：只看一件樣品，給收到連結的人用 */
const CardPage = () => {
  /** 網址上的名字 */
  const { name } = useParams()
  /** 目前的主題與切換 */
  const { theme, toggleTheme } = useLabTheme()
  /** 從對照頁回來時還原捲動與焦點 */
  const detailReturn = useDetailReturn()

  /** 這一件排第幾 */
  const index = MOTION_CRAFT_DEMOS.findIndex((demo) => demo.name === name)
  /** 這一件 */
  const demo = MOTION_CRAFT_DEMOS[index]
  /** 給卡片的編號與分類 */
  const meta = useMemo(
    () => (index < 0 ? null : getMotionCraftDemoMeta(index, true)),
    [index],
  )

  // 找不到這一件 → 回全部
  if (!demo) return <Navigate to="/" replace />

  return (
    <div className={styles.cardPage}>
      {/* 頂列：站名 → 看全部 */}
      <header className="cardPage-top">
        <span className="cardPage-brand">
          <span className="cardPage-kicker">LAB</span>
          動效樣品
        </span>
        {/* 深淺切換 & 看全部 */}
        <div className="cardPage-actions" data-morph="actions">
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
          <Link className="cardPage-all" to="/" state={{ card: demo.name }}>
            <Spotlight />
            <span className="cardPage-allLabel">
              看全部 {MOTION_CRAFT_DEMOS.length} 件
            </span>
          </Link>
        </div>
      </header>

      {/* 這一件 */}
      <motion.main
        key={demo.name}
        className="cardPage-main"
        {...SHELL_ENTER_MAIN}
        initial={detailReturn ? false : SHELL_ENTER_MAIN.initial}
      >
        <DemoCardMetaContext.Provider value={meta}>
          <demo.Component />
        </DemoCardMetaContext.Provider>
      </motion.main>
    </div>
  )
}

export default CardPage
