import { REPORT_CHART_VIEW, REPORT_HEAT_CELL } from "../../animations"
import {
  getReportColor,
  REPORT_RISK_ZONE,
  REPORT_SWOT_QUADS,
  REPORT_TOWS_LABELS,
} from "../../constants"
import { useReport } from "../../context"
import type {
  ReportBullet,
  ReportColor,
  ReportLevel,
  ReportPillKind,
} from "../../types"
import { Bullets, Chips, LabelCards } from "../Blocks"
import Icon from "../Icon"
import { Pill } from "../Marks"
import Rich, { Sources } from "../Rich"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { motion } from "framer-motion"
import { Fragment, memo, useLayoutEffect, useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"

type TimelineProps = {
  events: {
    /** 日期，只到月份的沒有日 */
    d: string
    /** 屬於哪一條線 */
    s: string
    t: string
    n: string
    src: string[]
  }[]
  /** 每一條線的名稱、顏色與圖示 */
  streams: Record<string, { n: string; k: ReportColor; i: string }>
  /** 篩選鈕的順序 */
  order: string[]
}

/** 時間線：上面一排篩選，下面按年份列出每件事 */
export const Timeline = memo(({ events, streams, order }: TimelineProps) => {
  /** 換成目前顯示的文字 */
  const { t } = useReport()
  /** 只看哪一條線，all 是全部 */
  const [filter, setFilter] = useState("all")
  /** 篩選鈕原本的位置 */
  const anchorRef = useRef<HTMLDivElement>(null)
  /** 換完篩選要不要把清單捲回開頭 */
  const shouldScrollRef = useRef(false)

  /** 篩選後留下的事 */
  const shown = events.filter((event) => filter === "all" || event.s === filter)

  /** 點篩選鈕 → 換一條線；篩選鈕已經貼在頂端時，清單也捲回開頭 */
  const handleFilter = useMemoizedFn((value: string) => {
    const main = anchorRef.current?.closest(".reportPage-main")
    const isStuck =
      main && anchorRef.current
        ? anchorRef.current.getBoundingClientRect().top <
          main.getBoundingClientRect().top
        : false
    shouldScrollRef.current = isStuck
    setFilter(value)
  })

  // 換了一條線 → 篩選鈕原本貼在頂端的話，把清單捲回開頭
  useLayoutEffect(() => {
    if (!shouldScrollRef.current) return
    shouldScrollRef.current = false
    anchorRef.current?.scrollIntoView({ block: "start" })
  }, [filter])

  return (
    <>
      <div ref={anchorRef} />
      <Chips
        label="按信息线筛选"
        value={filter}
        onChange={handleFilter}
        isSticky
        items={[
          { value: "all", label: "全部", count: events.length },
          ...order.map((key) => ({
            value: key,
            label: streams[key].n,
            color: streams[key].k,
            count: events.filter((event) => event.s === key).length,
          })),
        ]}
      />

      <div className="report-timeline">
        {shown.map((event, index) => {
          const year = event.d.slice(0, 4)
          const stream = streams[event.s]
          return (
            <Fragment key={event.d + event.t}>
              {/* 年份：這一年的第一件事前面 */}
              {year !== shown[index - 1]?.d.slice(0, 4) && (
                <div className="report-timelineYear">{year}</div>
              )}
              <div className="report-timelineItem">
                <div className="report-timelineDate">{event.d.slice(5)}</div>
                <div
                  className="report-timelineMark"
                  style={{ background: getReportColor(stream.k) }}
                  title={t(stream.n)}
                >
                  <Icon name={stream.i} />
                </div>
                <div className="report-timelineBody">
                  <b>{t(event.t)}</b>
                  <p>
                    {t(event.n)} <Sources ids={event.src} />
                  </p>
                </div>
              </div>
            </Fragment>
          )
        })}
      </div>
    </>
  )
})

type RuleMapProps = {
  groups: {
    /** 領域名稱 */
    t: string
    /** 圖示 */
    i: string
    items: {
      /** 狀態代號 */
      st: string
      /** 生效日或所處階段 */
      d: string
      t: string
      /** 規則本身 */
      r: string
      /** 含義 */
      so: string
      src: string[]
    }[]
  }[]
  /** 每種狀態的膠囊 */
  pills: Record<string, { kind: ReportPillKind; text: string }>
}

/** 要求地圖：一個領域一張卡，每列是狀態 → 規則 → 含義 */
export const RuleMap = memo(({ groups, pills }: RuleMapProps) => {
  /** 換成目前顯示的文字 */
  const { t } = useReport()

  return (
    <>
      {groups.map((group) => (
        <div key={group.t} className="report-rules">
          <div className="report-rulesHead">
            <Icon name={group.i} />
            {t(group.t)}
            <small>{t(`${group.items.length} 项`)}</small>
          </div>
          {group.items.map((item) => (
            <div key={item.t} className="report-rule">
              <div className="report-ruleState">
                <Pill {...pills[item.st]} />
                <small>{t(item.d)}</small>
              </div>
              <div>
                <b>{t(item.t)}</b>
                <br />
                {t(item.r)} <Sources ids={item.src} />
              </div>
              <div className="report-ruleSo">
                <Rich text={item.so} />
              </div>
            </div>
          ))}
        </div>
      ))}
    </>
  )
})

type HeatMapProps = {
  /** 每一欄的維度 */
  dims: string[]
  rows: {
    name: string
    sub: string
    /** 要標出來的那一列 */
    isMe?: boolean
    /** 每個維度的評分，0 是沒有公開資料 */
    sc: number[]
    /** 每個評分的理由 */
    why: string[]
    /** 點這一列要去的頁，頁碼後可帶參數 */
    to?: string
  }[]
}

/** 熱力表：一列一個主體，分數越高顏色越深 */
export const HeatMap = memo(({ dims, rows }: HeatMapProps) => {
  const navigate = useNavigate()
  /** 換成目前顯示的文字與這份報表的網址開頭 */
  const { t, basePath } = useReport()
  /** 游標指著哪一格，沒有是 null */
  const [focus, setFocus] = useState<{ row: number; col: number } | null>(null)

  /** 游標指著的那一列 */
  const focusRow = focus ? rows[focus.row] : undefined

  return (
    <>
      <motion.table
        className="report-heat"
        onPointerLeave={() => setFocus(null)}
        {...REPORT_CHART_VIEW}
      >
        <thead>
          <tr>
            <th />
            {dims.map((dim, index) => (
              <th
                key={dim}
                className={clsx(index === focus?.col && "report-heatDim--on")}
              >
                {t(dim)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr
              key={row.name}
              className={clsx(row.to && "report-heatRow--link")}
              onClick={
                row.to ? () => navigate(`${basePath}/${row.to}`) : undefined
              }
            >
              <th
                className={clsx(
                  "report-heatName",
                  row.isMe && "report-heatName--me",
                )}
              >
                {row.to ? (
                  <Link
                    to={`${basePath}/${row.to}`}
                    onClick={(event) => event.stopPropagation()}
                  >
                    {t(row.name)}
                  </Link>
                ) : (
                  t(row.name)
                )}
                <small>{t(row.sub)}</small>
              </th>
              {row.sc.map((score, index) => (
                <motion.td
                  key={index}
                  className={`report-heatCell report-heatCell--${score}`}
                  variants={REPORT_HEAT_CELL}
                  custom={rowIndex + index}
                  onPointerEnter={() => setFocus({ row: rowIndex, col: index })}
                >
                  {score || "—"}
                </motion.td>
              ))}
            </tr>
          ))}
        </tbody>
      </motion.table>

      {/* 游標指著的那一格：主體與維度 → 評分 → 理由 */}
      <div className="report-heatRead">
        {focus && focusRow ? (
          <>
            <b>{t(`${focusRow.name}：${dims[focus.col]}`)}</b>
            <span className="report-heatReadScore">
              {t("评分")} <b>{focusRow.sc[focus.col] || t("无公开数据")}</b>
            </span>
            <span>{t(focusRow.why[focus.col])}</span>
          </>
        ) : (
          <span>{t("悬停格子看评分理由，点一行看该主体的四象限")}</span>
        )}
      </div>

      {/* 圖例：五階 → 沒有公開資料 */}
      <div className="report-heatLegend">
        <span>{t("评分由低到高：")}</span>
        {[1, 2, 3, 4, 5].map((score) => (
          <span key={score}>
            <i className={`report-heatCell--${score}`} />
            {score}
          </span>
        ))}
        <span>
          <i className="report-heatCell--0" />
          {t("无公开数据")}
        </span>
      </div>
    </>
  )
})

type SwotProps = {
  name: string
  /** 名稱下的一句 */
  lede: string
  /** 評分的維度 */
  dims: string[]
  /** 每個維度的評分，0 是沒有公開資料 */
  sc: number[]
  /** 每個評分的理由 */
  why: string[]
  /** 關鍵數字：數字、名稱 */
  kv: [string, string][]
  /** 四象限各自的幾條 */
  quads: Record<"S" | "W" | "O" | "T", ReportBullet[]>
  /** 四類對策，順序是 SO、WO、ST、WT */
  tows: string[]
}

/** 一個主體的 SWOT：簡介與評分 → 四象限 → 對策 */
export const Swot = memo(
  ({ name, lede, dims, sc, why, kv, quads, tows }: SwotProps) => {
    /** 換成目前顯示的文字 */
    const { t } = useReport()

    return (
      <div>
        {/* 簡介：名稱 → 六維評分 → 關鍵數字 */}
        <div className="report-profile">
          <div>
            <h3 className="report-profileName">{t(name)}</h3>
            <p className="report-profileLede">{t(lede)}</p>
          </div>
          <div className="report-profileScores">
            {sc.map((score, index) => (
              <span key={dims[index]} title={t(why[index])}>
                {t(dims[index])} <b>{score || "—"}</b>
              </span>
            ))}
          </div>
          <div className="report-profileKv">
            {kv.map(([value, label]) => (
              <span key={label}>
                <b>{t(value)}</b>
                {t(label)}
              </span>
            ))}
          </div>
        </div>

        {/* 四象限 */}
        <div className="report-swot">
          {REPORT_SWOT_QUADS.map((quad) => (
            <div
              key={quad.key}
              className={clsx(
                "report-swotQuad",
                quad.isPositive && "report-swotQuad--pos",
              )}
            >
              <span className="report-swotLetter" aria-hidden>
                {quad.key}
              </span>
              <div className="report-swotHead">
                <Icon name={quad.icon} />
                {t(quad.name)}
                <small>{t(quad.sub)}</small>
              </div>
              <Bullets items={quads[quad.key]} />
            </div>
          ))}
        </div>

        <h3 className="report-subTitle">{t("从 SWOT 到对策")}</h3>
        <LabelCards
          items={tows.map((text, index) => ({
            label: REPORT_TOWS_LABELS[index],
            text,
          }))}
        />
      </div>
    )
  },
)

type RiskProps = {
  /** 風險，編號就是它在這裡的順序 */
  risks: {
    name: string
    /** 可能性 */
    lik: ReportLevel
    /** 影響 */
    imp: ReportLevel
  }[]
  /** 標亮第幾項，沒有是 null */
  active: number | null
  /** 游標移到第幾項上，移開是 null */
  onActive: (index: number | null) => void
}

/** 風險矩陣：橫軸可能性、縱軸影響，每個圓點是一項風險的編號 */
export const RiskMatrix = memo(({ risks, active, onActive }: RiskProps) => {
  /** 換成目前顯示的文字 */
  const { t } = useReport()

  return (
    <div className="report-risk">
      <div className="report-riskY">
        <span>{t("影响 高")}</span>
        <span>{t("影响 中")}</span>
        <span>{t("影响 低")}</span>
      </div>
      <div className="report-riskGrid">
        {REPORT_RISK_ZONE.map((cell) => (
          <div
            key={cell.imp + cell.lik}
            className={`report-riskCell report-riskCell--${cell.zone}`}
          >
            {risks.map(
              (risk, index) =>
                risk.imp === cell.imp &&
                risk.lik === cell.lik && (
                  <b
                    key={risk.name}
                    className={clsx(
                      "report-num",
                      index === active && "report-num--on",
                    )}
                    title={t(risk.name)}
                    onPointerEnter={() => onActive(index)}
                    onPointerLeave={() => onActive(null)}
                  >
                    {index + 1}
                  </b>
                ),
            )}
          </div>
        ))}
      </div>
      <div className="report-riskX">
        <span>{t("可能性 低")}</span>
        <span>{t("可能性 中")}</span>
        <span>{t("可能性 高")}</span>
      </div>
    </div>
  )
})

type DotCountProps = {
  /** 一共幾顆 */
  total: number
  /** 前幾顆是實心 */
  on: number
  /** 給讀屏的一句 */
  label: string
  /** 實心與空心各自的名稱 */
  legend: [string, string]
}

/** 圓點計數：一顆代表一家，實心的是達標的 */
export const DotCount = memo(({ total, on, label, legend }: DotCountProps) => {
  /** 換成目前顯示的文字 */
  const { t } = useReport()

  return (
    <div>
      <div className="report-dotCount" role="img" aria-label={t(label)}>
        {Array.from({ length: total }, (_, index) => (
          <i
            key={index}
            className={clsx(index < on && "report-dotCount--on")}
          />
        ))}
      </div>
      <div className="report-legend">
        <span>
          <i className="report-dotCountMark report-dotCount--on" />
          {t(legend[0])}
        </span>
        <span>
          <i className="report-dotCountMark" />
          {t(legend[1])}
        </span>
      </div>
    </div>
  )
})
