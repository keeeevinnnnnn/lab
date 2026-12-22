import { REPORT_BACK_ENTER, REPORT_NAV_MOVE } from "./animations"
import Icon from "./components/Icon"
import SourcePop from "./components/SourcePop"
import TipLayer from "./components/TipLayer"
import { fixReportTwText, REPORT_LANG_KEY, REPORT_LANGS } from "./constants"
import { createReportTipBridge, ReportContext } from "./context"
import styles from "./index.module.scss"
import type {
  ReportContextValue,
  ReportGroup,
  ReportLang,
  ReportSource,
} from "./types"
import MotionButton from "@/components/MotionButton"
import Spotlight from "@/components/Spotlight"
import { SHELL_ENTER_LEFT } from "@/constant/shellMotion"
import { useEventListener, useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { AnimatePresence, motion } from "framer-motion"
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react"
import { Link, useNavigate, useParams } from "react-router-dom"

/** 出處浮層的寬度 */
const POP_WIDTH = 300
/** 出處浮層預留的高度，下面放不下就改放上面 */
const POP_HEIGHT = 170
/** 出處浮層離標籤與視窗邊多遠 */
const POP_GAP = 6

/** 原文照樣回傳 */
const keepText = (text: string) => text

type ReportPageProps = {
  /** 標題上方小字 */
  kicker?: string
  /** 報表名稱，要斷行的地方寫 \n */
  title: string
  /** 標題下方一行 */
  lead: string
  /** 密級、版本、聯絡人這類要一直看得到的標示，導覽與印出來的每一頁開頭都會帶 */
  mark?: string
  /** 導覽最下面的一句，例如資料截至哪一天 */
  foot: string
  /** 這份報表的網址開頭，例如 /igaming-report */
  basePath: string
  /** 導覽的分組與每一頁 */
  groups: ReportGroup[]
  sources: ReportSource[]
  /** 出處分級的名稱 */
  tiers: Record<string, string>
  /** 出處列表在哪一頁 */
  sourcePageNo: string
}

/**
 * 報表頁外殼：左邊導覽（分組 → 頁）→ 右邊一次顯示一頁。
 * 用在每一份報表，頁面只給分組、每一頁的內容與出處
 */
const ReportPage = ({
  kicker,
  title,
  lead,
  mark,
  foot,
  basePath,
  groups,
  sources,
  tiers,
  sourcePageNo,
}: ReportPageProps) => {
  /** 網址上的頁碼 */
  const { page } = useParams<{ page: string }>()
  const navigate = useNavigate()
  /** 顯示簡體還是繁體 */
  const [lang, setLang] = useState<ReportLang>(() =>
    localStorage.getItem(REPORT_LANG_KEY) === "tw" ? "tw" : "cn",
  )
  /** 簡轉繁的函數，還沒載入是 null */
  const [convert, setConvert] = useState<((text: string) => string) | null>(
    null,
  )
  /** 開著的出處浮層 */
  const [pop, setPop] = useState<{ id: string; style: CSSProperties } | null>(
    null,
  )
  /** 從哪一頁的哪個位置跳到出處頁，給返回鈕用 */
  const [back, setBack] = useState<{ no: string; top: number } | null>(null)
  /** 內容的捲動區 */
  const mainRef = useRef<HTMLElement>(null)
  /** 導覽的捲動區 */
  const groupsRef = useRef<HTMLDivElement>(null)
  /** 提示層的操作與接上提示層的函數 */
  const [tipBridge] = useState(createReportTipBridge)
  /** 換頁後要捲回的位置，沒有就回頂端 */
  const restoreRef = useRef<number | null>(null)
  /** 導覽的選中底 */
  const navLayoutId = useId()
  /** 簡繁切換的選中底 */
  const langLayoutId = useId()

  /** 全部的頁，照順序 */
  const pages = useMemo(() => groups.flatMap((group) => group.pages), [groups])
  /** 目前這一頁在第幾個，網址上的頁碼不存在就是第一頁 */
  const pageIndex = Math.max(
    0,
    pages.findIndex((item) => item.no === page),
  )
  const current = pages[pageIndex]
  const prev = pages[pageIndex - 1]
  const next = pages[pageIndex + 1]
  const pageNo = current.no
  /** 出處，用編號查 */
  const sourceMap = useMemo(
    () => new Map(sources.map((source) => [source.id, source])),
    [sources],
  )
  /** 浮層正在看的那一條 */
  const popSource = pop ? sourceMap.get(pop.id) : undefined
  /** 把原文換成目前顯示的文字 */
  const t = lang === "tw" && convert ? convert : keepText

  // 第一次顯示繁體 → 載入轉換字典，載好之前先顯示原文
  useEffect(() => {
    if (lang !== "tw" || convert) return
    let isCancelled = false
    import("opencc-js/cn2t").then(({ Converter }) => {
      if (isCancelled) return
      const converter = Converter({ from: "cn", to: "tw" })
      const cache = new Map<string, string>()
      setConvert(() => (text: string) => {
        const cached = cache.get(text)
        if (cached !== undefined) return cached
        const result = fixReportTwText(converter(text))
        cache.set(text, result)
        return result
      })
    })
    return () => {
      isCancelled = true
    }
  }, [lang, convert])

  // 換頁 → 捲到頂端（從出處頁返回時捲回原位）、導覽捲到這一頁，並收掉浮層與提示
  useLayoutEffect(() => {
    mainRef.current?.scrollTo({ top: restoreRef.current ?? 0 })
    restoreRef.current = null
    groupsRef.current
      ?.querySelector(".reportPage-item--active")
      ?.scrollIntoView({ block: "nearest" })
    setPop(null)
    tipBridge.api.hide()
    if (pageNo !== sourcePageNo) setBack(null)
  }, [pageNo, sourcePageNo, tipBridge])

  // 點浮層與出處標籤以外的地方 → 收掉浮層
  useEventListener("pointerdown", (event) => {
    if (!(event.target instanceof Element)) return
    if (event.target.closest(".reportPage-pop, .report-chip")) return
    setPop(null)
  })
  useEventListener("keydown", (event) => {
    if (event.key === "Escape") setPop(null)
  })

  /** 切換簡體、繁體，並記住這次的選擇 */
  const handleLang = useMemoizedFn((value: ReportLang) => {
    setLang(value)
    localStorage.setItem(REPORT_LANG_KEY, value)
  })

  /** 點出處標籤 → 在它旁邊開浮層，再點同一顆收起 */
  const handleSource = useMemoizedFn((id: string, anchor: HTMLElement) => {
    if (pop?.id === id) return setPop(null)
    const rect = anchor.getBoundingClientRect()
    const left = Math.max(
      POP_GAP,
      Math.min(rect.left, window.innerWidth - POP_WIDTH - POP_GAP * 2),
    )
    /** 下面放不下 → 改放標籤上面，從左下角長出來 */
    const isAbove = rect.bottom + POP_HEIGHT > window.innerHeight
    setPop({
      id,
      style: isAbove
        ? {
            left,
            bottom: window.innerHeight - rect.top + POP_GAP,
            transformOrigin: "left bottom",
          }
        : { left, top: rect.bottom + POP_GAP, transformOrigin: "left top" },
    })
  })

  /** 點到出處頁查看 → 記下現在的位置 → 跳到出處頁的那一條 */
  const handleGoSource = useMemoizedFn(() => {
    if (!pop) return
    if (pageNo !== sourcePageNo)
      setBack({ no: pageNo, top: mainRef.current?.scrollTop ?? 0 })
    navigate(`${basePath}/${sourcePageNo}?s=${pop.id}`)
    setPop(null)
  })

  /** 點返回 → 回到跳過來之前的那一頁與位置 */
  const handleBack = useMemoizedFn(() => {
    if (!back) return
    restoreRef.current = back.top
    navigate(`${basePath}/${back.no}`)
  })

  /** 捲動內容 → 收掉浮層與提示 */
  const handleScroll = useMemoizedFn(() => {
    if (pop) setPop(null)
    tipBridge.api.hide()
  })

  /** 報表各處共用的狀態與操作 */
  const context = useMemo<ReportContextValue>(
    () => ({
      lang,
      t,
      basePath,
      pageNo,
      sources: sourceMap,
      tiers,
      sourcePageNo,
      openSourceId: pop?.id ?? null,
      onSource: handleSource,
      tip: tipBridge.api,
    }),
    [
      lang,
      t,
      basePath,
      pageNo,
      sourceMap,
      tiers,
      sourcePageNo,
      pop?.id,
      handleSource,
      tipBridge,
    ],
  )

  return (
    <ReportContext.Provider value={context}>
      <div
        className={styles.reportPage}
        lang={lang === "tw" ? "zh-Hant" : "zh-Hans"}
      >
        {/* 導覽：標題 → 分組與頁 → 資料日期與簡繁切換 */}
        <motion.nav className="reportPage-nav" {...SHELL_ENTER_LEFT}>
          {kicker && <span className="reportPage-kicker">{t(kicker)}</span>}
          <h1 className="reportPage-title">{t(title)}</h1>
          <p className="reportPage-lead">{t(lead)}</p>
          {mark && <span className="reportPage-mark">{t(mark)}</span>}

          <div ref={groupsRef} className="reportPage-groups">
            {groups.map((group) => (
              <div key={group.title} className="reportPage-group">
                <span className="reportPage-groupName">{t(group.title)}</span>
                {group.pages.map((item) => (
                  <Link
                    key={item.no}
                    className={clsx(
                      "reportPage-item",
                      item.no === pageNo && "reportPage-item--active",
                    )}
                    to={`${basePath}/${item.no}`}
                    draggable={false}
                  >
                    {item.no === pageNo && (
                      <motion.span
                        className="reportPage-itemBg"
                        layoutId={navLayoutId}
                        transition={REPORT_NAV_MOVE}
                      />
                    )}
                    <Spotlight />
                    <span className="reportPage-itemNo">{item.no}</span>
                    <span className="reportPage-itemName">{t(item.title)}</span>
                  </Link>
                ))}
              </div>
            ))}
          </div>

          <div className="reportPage-foot">
            <span className="reportPage-footText">{t(foot)}</span>
            <div className="reportPage-langs">
              {REPORT_LANGS.map((item) => (
                <MotionButton
                  key={item.value}
                  className={clsx(
                    "reportPage-lang",
                    item.value === lang && "reportPage-lang--active",
                  )}
                  onClick={() => handleLang(item.value)}
                >
                  {item.value === lang && (
                    <motion.span
                      className="reportPage-langBg"
                      layoutId={langLayoutId}
                      transition={REPORT_NAV_MOVE}
                    />
                  )}
                  <span className="reportPage-langText">{item.label}</span>
                </MotionButton>
              ))}
            </div>
          </div>
        </motion.nav>

        {/* 內容：目前這一頁 → 上一頁、下一頁 */}
        <main ref={mainRef} className="reportPage-main" onScroll={handleScroll}>
          <div key={pageNo} className="reportPage-content">
            {/* 印出來才顯示：報表名稱與標示 */}
            <div className="reportPage-printHead">
              {t(title.replace("\n", " "))}
              {mark && <span className="reportPage-mark">{t(mark)}</span>}
            </div>
            <current.Content />

            <nav className="reportPage-pager">
              {prev && (
                <Link
                  className="reportPage-pagerLink"
                  to={`${basePath}/${prev.no}`}
                >
                  <small>{t("上一页")}</small>
                  <b>
                    {prev.no} {t(prev.title)}
                  </b>
                </Link>
              )}
              {next && (
                <Link
                  className="reportPage-pagerLink reportPage-pagerLink--next"
                  to={`${basePath}/${next.no}`}
                >
                  <small>{t("下一页")}</small>
                  <b>
                    {next.no} {t(next.title)}
                  </b>
                </Link>
              )}
            </nav>
          </div>
        </main>

        {/* 出處浮層：點了出處標籤才顯示 */}
        <AnimatePresence>
          {pop && popSource && (
            <SourcePop
              source={popSource}
              style={pop.style}
              onGo={handleGoSource}
            />
          )}
        </AnimatePresence>

        {/* 返回鈕：從別頁跳到出處頁才顯示 */}
        <AnimatePresence>
          {back && pageNo === sourcePageNo && (
            <motion.div className="reportPage-back" {...REPORT_BACK_ENTER}>
              <MotionButton className="reportPage-backBtn" onClick={handleBack}>
                <Icon name="back" />
                {t(`返回第 ${back.no} 页原位置`)}
              </MotionButton>
            </motion.div>
          )}
        </AnimatePresence>

        <TipLayer onReady={tipBridge.bind} />
      </div>
    </ReportContext.Provider>
  )
}

export default ReportPage
