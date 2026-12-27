import { DemoCardMetaContext } from "./components/DemoCard"
import {
  DEMO_CATEGORY_TABS,
  getMotionCraftCardPath,
  MOTION_CRAFT_CARD_PARAM,
  MOTION_CRAFT_INDEX_STEP,
  MOTION_CRAFT_JUMP_NEAR,
  MOTION_CRAFT_JUMP_TIMEOUT_MS,
  MOTION_CRAFT_VARIANT_PARAM,
  pickMotionCraftActive,
} from "./constants"
import {
  getMotionCraftDemoMeta,
  MOTION_CRAFT_DEMO_COUNTS,
  MOTION_CRAFT_DEMOS,
} from "./demos"
import styles from "./index.module.scss"
import useDetailReturn from "./pageMorph/useDetailReturn"
import type { DemoCategory } from "./types"
import MotionButton from "@/components/MotionButton"
import Spotlight from "@/components/Spotlight"
import ThemeToggle from "@/components/ThemeToggle"
import { SHELL_ENTER_LEFT, SHELL_ENTER_MAIN } from "@/constant/shellMotion"
import useLabTheme from "@/hooks/useLabTheme"
import { useEventListener, useMemoizedFn, useMount } from "ahooks"
import clsx from "clsx"
import { motion } from "framer-motion"
import {
  type CSSProperties,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { Navigate, useLocation, useSearchParams } from "react-router-dom"

/** 動效樣品頁：左邊索引 → 右邊一件一列 */
const MotionCraft = () => {
  /** 從單件頁回來時帶著的那一件 */
  const location = useLocation()
  /** 網址上的參數 */
  const [searchParams] = useSearchParams()
  /** 從對照頁回來時還原捲動、焦點與篩選 */
  const detailReturn = useDetailReturn()
  /** 當前分類 */
  const [category, setCategory] = useState<DemoCategory | "all">(
    detailReturn?.category ?? "all",
  )
  /** 畫面中央的那一件 */
  const [activeName, setActiveName] = useState<string>(() =>
    MOTION_CRAFT_DEMOS.some((demo) => demo.name === location.state?.card)
      ? location.state.card
      : MOTION_CRAFT_DEMOS[0].name,
  )
  /** 每一列 */
  const rowMapRef = useRef<Record<string, HTMLElement | null>>({})
  /** 索引的每一項 */
  const indexMapRef = useRef<Record<string, HTMLElement | null>>({})
  /** 換篩選後要停在哪一件 */
  const landNameRef = useRef("")
  /** 點索引後正在前往的那一件，到了才清掉 */
  const jumpTargetRef = useRef("")
  /** 前往途中沒收到捲動結束時的保底計時 */
  const jumpTimerRef = useRef(0)
  /** 目前的主題與切換 */
  const { theme, toggleTheme } = useLabTheme()

  /** 當前分類下的 demo，編號照全頁順序 */
  const visibleDemos = useMemo(
    () =>
      MOTION_CRAFT_DEMOS.map((demo, index) => ({
        ...demo,
        meta: { ...getMotionCraftDemoMeta(index, false), category },
      })).filter((demo) => category === "all" || demo.category === category),
    [category],
  )

  /** 舊連結指定的那一件 */
  const legacyCard = searchParams.get(MOTION_CRAFT_CARD_PARAM)
  /** 目前這一件在清單裡排第幾 */
  const activeIndex = Math.max(
    visibleDemos.findIndex((demo) => demo.name === activeName),
    0,
  )
  /** 篩選與索引選中底的位置 */
  const cssVars = {
    "--filter-index": DEMO_CATEGORY_TABS.findIndex(
      (tab) => tab.value === category,
    ),
    "--marker-y": `${activeIndex * MOTION_CRAFT_INDEX_STEP}px`,
  } as CSSProperties

  // 從單件頁回來 → 直接落在那一件；從對照頁回來的已經還原好了
  useMount(() => {
    if (detailReturn) return
    const row = rowMapRef.current[activeName]
    if (row) window.scrollTo(0, row.offsetTop)
  })

  // 篩選換完、畫面還沒畫出來前 → 直接落在該停的那一件
  useLayoutEffect(() => {
    const row = rowMapRef.current[landNameRef.current]
    if (row) window.scrollTo(0, row.offsetTop)
    landNameRef.current = ""
  }, [category])

  // 目前這一件換了 → 索引那一項捲進索引欄
  useEffect(() => {
    indexMapRef.current[activeName]?.scrollIntoView({ block: "nearest" })
  }, [activeName, visibleDemos])

  /** 恢復跟著捲動換目前這一件 */
  const handleArrive = useMemoizedFn(() => {
    window.clearTimeout(jumpTimerRef.current)
    jumpTargetRef.current = ""
  })
  /** 捲動停了 → 真的停在要去的那一件才算到（先切到附近那一下也會停一次） */
  const handleScrollEnd = useMemoizedFn(() => {
    const row = rowMapRef.current[jumpTargetRef.current]
    if (row && Math.abs(row.offsetTop - window.scrollY) < 2) handleArrive()
  })

  /** 捲動或視窗變了 → 重新判斷目前是哪一件；正在前往某一件時不跟 */
  const handleScroll = useMemoizedFn(() => {
    if (jumpTargetRef.current) return
    // 視窗很高時頭尾兩件捲不到會換掉的位置：頂端固定第一件、底端固定最後一件
    if (window.scrollY <= 2)
      return setActiveName(visibleDemos[0]?.name ?? activeName)
    const { scrollHeight } = document.documentElement
    if (window.scrollY + window.innerHeight >= scrollHeight - 2)
      return setActiveName(visibleDemos.at(-1)?.name ?? activeName)
    const rows = visibleDemos.flatMap((demo) => {
      const rect = rowMapRef.current[demo.name]?.getBoundingClientRect()
      return rect
        ? [{ name: demo.name, top: rect.top, bottom: rect.bottom }]
        : []
    })
    setActiveName(pickMotionCraftActive(rows, activeName, window.innerHeight))
  })

  useEventListener("scrollend", handleScrollEnd, { target: () => window })
  useEventListener("scroll", handleScroll, {
    target: () => window,
    passive: true,
  })
  useEventListener("resize", handleScroll, { target: () => window })

  /** 點分類 → 篩選；目前這一件還在就留在它身上，不在才回第一件 */
  const handleCategory = useMemoizedFn((value: DemoCategory | "all") => {
    const next = MOTION_CRAFT_DEMOS.filter(
      (demo) => value === "all" || demo.category === value,
    )
    const isKept = next.some((demo) => demo.name === activeName)
    landNameRef.current = isKept ? activeName : (next[0]?.name ?? "")
    setCategory(value)
    if (!isKept) setActiveName(landNameRef.current)
  })
  /** 點索引 → 選中底直接到那一件 → 太遠先切到附近，只捲最後一小段 */
  const handleJump = useMemoizedFn((name: string) => {
    const row = rowMapRef.current[name]
    if (!row) return
    const distance = row.offsetTop - window.scrollY
    // 已經停在那一件的位置 → 只換選中，不用捲
    if (!distance) return setActiveName(name)
    jumpTargetRef.current = name
    window.clearTimeout(jumpTimerRef.current)
    jumpTimerRef.current = window.setTimeout(
      handleArrive,
      MOTION_CRAFT_JUMP_TIMEOUT_MS,
    )
    setActiveName(name)
    if (Math.abs(distance) > MOTION_CRAFT_JUMP_NEAR) {
      window.scrollTo(
        0,
        row.offsetTop - Math.sign(distance) * MOTION_CRAFT_JUMP_NEAR,
      )
    }
    window.scrollTo({ top: row.offsetTop, behavior: "smooth" })
  })

  // 舊連結（?card=）→ 轉到單件頁
  if (MOTION_CRAFT_DEMOS.some((demo) => demo.name === legacyCard)) {
    return (
      <Navigate
        to={getMotionCraftCardPath(
          legacyCard ?? "",
          searchParams.get(MOTION_CRAFT_VARIANT_PARAM),
        )}
        replace
      />
    )
  }

  return (
    <div className={styles.motionCraft} style={cssVars}>
      {/* 索引欄：站名 & 分類篩選固定在頂端 → 每一件 */}
      <motion.aside
        className="motionCraft-rail"
        {...SHELL_ENTER_LEFT}
        initial={detailReturn ? false : SHELL_ENTER_LEFT.initial}
      >
        <span className="motionCraft-kicker">LAB</span>
        <h1 className="motionCraft-brand">動效樣品</h1>
        {/* 深淺切換 */}
        <div className="motionCraft-theme">
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>

        <nav className="motionCraft-filter">
          {/* 選中底 */}
          <span className="motionCraft-filterIndicator" />
          {DEMO_CATEGORY_TABS.map((tab) => (
            <MotionButton
              key={tab.value}
              className={clsx(
                "motionCraft-filterItem",
                tab.value === category && "motionCraft-filterItem--active",
              )}
              onClick={() => handleCategory(tab.value)}
            >
              {tab.label} {MOTION_CRAFT_DEMO_COUNTS[tab.value]}
            </MotionButton>
          ))}
        </nav>

        <div className="motionCraft-index">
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

      {/* 目前是清單裡的第幾件 */}
      <span className="motionCraft-position">
        <b>{String(activeIndex + 1).padStart(2, "0")}</b> /{" "}
        {String(visibleDemos.length).padStart(2, "0")}
      </span>

      {/* 每一件 */}
      <motion.main
        className="motionCraft-main"
        {...SHELL_ENTER_MAIN}
        initial={detailReturn ? false : SHELL_ENTER_MAIN.initial}
      >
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
