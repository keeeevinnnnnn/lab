import { FILTER_INDICATOR_TRANSITION } from "./animations"
import { DemoCardMetaContext } from "./components/DemoCard"
import {
  DEMO_CATEGORY_TABS,
  getMotionCraftCardFromUrl,
  setMotionCraftCardToUrl,
} from "./constants"
import { MOTION_CRAFT_DEMO_COUNTS, MOTION_CRAFT_DEMOS } from "./demos"
import styles from "./index.module.scss"
import type { DemoCategory } from "./types"
import MotionButton from "@/components/MotionButton"
import Spotlight from "@/components/Spotlight"
import { SHELL_ENTER_LEFT, SHELL_ENTER_MAIN } from "@/constant/shellMotion"
import { useMemoizedFn, useMount } from "ahooks"
import clsx from "clsx"
import { motion } from "framer-motion"
import { useEffect, useMemo, useRef, useState } from "react"

/** 動效樣品頁：左邊索引 → 右邊一件一列 */
const MotionCraft = () => {
  /** 當前分類 */
  const [category, setCategory] = useState<DemoCategory | "all">("all")
  /** 畫面中央的那一件 */
  const [activeName, setActiveName] = useState(
    () => getMotionCraftCardFromUrl() || MOTION_CRAFT_DEMOS[0].name,
  )
  /** 每一列 */
  const rowMapRef = useRef<Record<string, HTMLElement | null>>({})
  /** 索引的每一項 */
  const indexMapRef = useRef<Record<string, HTMLElement | null>>({})
  /** 索引清單 */
  const indexListRef = useRef<HTMLDivElement>(null)

  /** 當前分類下的 demo，編號照全頁順序 */
  const visibleDemos = useMemo(
    () =>
      MOTION_CRAFT_DEMOS.map((demo, index) => ({
        ...demo,
        meta: {
          name: demo.name,
          no: String(index + 1).padStart(2, "0"),
          categoryLabel:
            DEMO_CATEGORY_TABS.find((tab) => tab.value === demo.category)
              ?.label ?? "",
        },
      })).filter((demo) => category === "all" || demo.category === category),
    [category],
  )

  /** 目前這一件的編號 */
  const activeNo =
    visibleDemos.find((demo) => demo.name === activeName)?.meta.no ?? "--"

  // 網址指定了某一件 → 直接捲到它
  useMount(() => {
    const name = getMotionCraftCardFromUrl()
    if (name) rowMapRef.current[name]?.scrollIntoView({ block: "start" })
  })

  // 哪一列壓到畫面中線，哪一列就是目前這一件
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((entry) => entry.isIntersecting)
        if (hit) setActiveName((hit.target as HTMLElement).dataset.name ?? "")
      },
      { rootMargin: "-50% 0px -50% 0px" },
    )
    Object.values(rowMapRef.current).forEach(
      (row) => row && observer.observe(row),
    )
    return () => observer.disconnect()
  }, [visibleDemos])

  // 目前這一件換了 → 寫進網址，索引標記移到對應那一項
  useEffect(() => {
    const item = indexMapRef.current[activeName]
    if (!item) return
    if (getMotionCraftCardFromUrl() !== activeName) {
      setMotionCraftCardToUrl(activeName)
    }
    indexListRef.current?.style.setProperty("--marker-y", `${item.offsetTop}px`)
    item.scrollIntoView({ block: "nearest" })
  }, [activeName, visibleDemos])

  /** 點分類 → 回到頁首 → 篩選 */
  const handleCategory = useMemoizedFn((value: DemoCategory | "all") => {
    window.scrollTo(0, 0)
    setCategory(value)
  })
  /** 點索引 → 捲到那一件 */
  const handleJump = useMemoizedFn((name: string) =>
    rowMapRef.current[name]?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    }),
  )

  return (
    <div className={styles.motionCraft}>
      {/* 索引欄：站名 → 分類篩選 → 每一件 */}
      <motion.aside className="motionCraft-rail" {...SHELL_ENTER_LEFT}>
        <span className="motionCraft-kicker">MOTION CRAFT</span>
        <h1 className="motionCraft-brand">動效樣品</h1>
        <p className="motionCraft-lead">一件一個效果，可以直接按</p>

        <nav className="motionCraft-filter">
          {DEMO_CATEGORY_TABS.map((tab) => {
            const isActive = tab.value === category
            return (
              <MotionButton
                key={tab.value}
                className={clsx(
                  "motionCraft-filterItem",
                  isActive && "motionCraft-filterItem--active",
                )}
                onClick={() => handleCategory(tab.value)}
              >
                {/* 選中底 */}
                {isActive && (
                  <motion.span
                    className="motionCraft-filterIndicator"
                    layoutId="motionCraftFilter"
                    layoutDependency={category}
                    transition={FILTER_INDICATOR_TRANSITION}
                  />
                )}
                <span className="motionCraft-filterLabel">
                  {tab.label} {MOTION_CRAFT_DEMO_COUNTS[tab.value]}
                </span>
              </MotionButton>
            )
          })}
        </nav>

        <div className="motionCraft-index" ref={indexListRef}>
          {/* 選中底 */}
          <span className="motionCraft-indexMarker" />
          {visibleDemos.map((demo) => (
            <button
              key={demo.name}
              type="button"
              className={clsx(
                "motionCraft-indexItem",
                demo.name === activeName && "motionCraft-indexItem--active",
              )}
              ref={(node) => {
                indexMapRef.current[demo.name] = node
              }}
              onClick={() => handleJump(demo.name)}
            >
              <Spotlight />
              <span className="motionCraft-indexNo">{demo.meta.no}</span>
              <span className="motionCraft-indexText">
                <span className="motionCraft-indexName">{demo.title}</span>
                <span className="motionCraft-indexSub">
                  {demo.meta.categoryLabel}
                </span>
              </span>
            </button>
          ))}
        </div>
      </motion.aside>

      {/* 目前第幾件 */}
      <span className="motionCraft-position">
        <b>{activeNo}</b> / {String(MOTION_CRAFT_DEMOS.length).padStart(2, "0")}
      </span>

      {/* 每一件 */}
      <motion.main className="motionCraft-main" {...SHELL_ENTER_MAIN}>
        {visibleDemos.map((demo) => (
          <article
            key={demo.name}
            className={clsx(
              "motionCraft-row",
              demo.name !== activeName && "motionCraft-row--dim",
            )}
            data-name={demo.name}
            ref={(node) => {
              rowMapRef.current[demo.name] = node
            }}
          >
            <DemoCardMetaContext.Provider value={demo.meta}>
              <demo.Component />
            </DemoCardMetaContext.Provider>
          </article>
        ))}
      </motion.main>
    </div>
  )
}

export default MotionCraft
