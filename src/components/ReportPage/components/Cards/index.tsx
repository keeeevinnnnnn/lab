import { useReport } from "../../context"
import Icon from "../Icon"
import Rich, { Sources } from "../Rich"
import Spotlight from "@/components/Spotlight"
import clsx from "clsx"
import { memo, type CSSProperties } from "react"
import { Link } from "react-router-dom"

type KpisProps = {
  items: {
    label: string
    /** 大數字，貨幣符號寫在裡面 */
    value: string
    /** 數字後面的小單位 */
    unit?: string
    /** 數字下面的一句，照富文字的記號寫 */
    note: string
    src?: string[]
  }[]
}

/** 關鍵數字：一排大數字，各帶名稱、說明與出處 */
export const Kpis = memo(({ items }: KpisProps) => {
  /** 換成目前顯示的文字 */
  const { t } = useReport()

  return (
    <div className="report-kpis">
      {items.map((item) => (
        <div key={item.label} className="report-kpi">
          <div className="report-kpiLabel">{t(item.label)}</div>
          <div className="report-kpiValue">
            {item.value}
            {item.unit && <small>{t(item.unit)}</small>}
          </div>
          <div className="report-kpiNote">
            <Rich text={item.note} /> {item.src && <Sources ids={item.src} />}
          </div>
        </div>
      ))}
    </div>
  )
})

type StatsProps = {
  items: {
    value: string
    unit?: string
    /** 數字下面的說明，照富文字的記號寫 */
    text: string
    src?: string[]
  }[]
}

/** 統計列：比關鍵數字輕一階，數字上面一道線 */
export const Stats = memo(({ items }: StatsProps) => {
  /** 換成目前顯示的文字 */
  const { t } = useReport()

  return (
    <div className="report-stats">
      {items.map((item) => (
        <div key={item.value + item.text} className="report-stat">
          <span className="report-statValue">
            {t(item.value)}
            {item.unit && <small>{t(item.unit)}</small>}
          </span>
          <Rich text={item.text} /> {item.src && <Sources ids={item.src} />}
        </div>
      ))}
    </div>
  )
})

type PointsProps = {
  items: {
    title: string
    /** 照富文字的記號寫 */
    text: string
  }[]
}

/** 編號要點：兩欄，一條一個大編號 */
export const Points = memo(({ items }: PointsProps) => {
  /** 換成目前顯示的文字 */
  const { t } = useReport()

  return (
    <div className="report-points">
      {items.map((item, index) => (
        <div key={item.title} className="report-point">
          <span className="report-pointNo">{index + 1}</span>
          <div>
            <b className="report-pointTitle">{t(item.title)}</b>
            <p className="report-pointText">
              <Rich text={item.text} />
            </p>
          </div>
        </div>
      ))}
    </div>
  )
})

type CardGridProps = {
  /** 一列幾張，不給就照寬度自己排 */
  cols?: number
  items: {
    icon?: string
    /** 照富文字的記號寫 */
    title: string
    /** 照富文字的記號寫 */
    text: string
    /** 點了連到哪一頁，頁碼後面可以帶 ?參數 */
    to?: string
  }[]
}

/** 卡片格：一格一個小標題與一段話，帶連結的整格可點 */
export const CardGrid = memo(({ cols, items }: CardGridProps) => {
  /** 網址開頭 */
  const { basePath } = useReport()
  /** 指定一列幾張時的欄寬 */
  const style: CSSProperties | undefined = cols
    ? { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }
    : undefined

  return (
    <div className="report-cards" style={style}>
      {items.map((item) => {
        const body = (
          <>
            <b className="report-cardTitle">
              {item.icon && <Icon name={item.icon} />}
              <Rich text={item.title} />
            </b>
            <span className="report-cardText">
              <Rich text={item.text} />
            </span>
          </>
        )
        if (!item.to)
          return (
            <div key={item.title} className="report-card">
              {body}
            </div>
          )

        return (
          <Link
            key={item.title}
            className={clsx("report-card", "report-card--link")}
            to={`${basePath}/${item.to}`}
          >
            <Spotlight />
            {body}
          </Link>
        )
      })}
    </div>
  )
})
