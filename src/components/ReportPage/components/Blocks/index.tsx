import { REPORT_NAV_MOVE } from "../../animations"
import { getReportColor } from "../../constants"
import { useReport } from "../../context"
import type { ReportBullet, ReportColor, ReportLevel } from "../../types"
import Icon from "../Icon"
import { Pill, type PillProps } from "../Marks"
import Rich, { Sources } from "../Rich"
import MotionButton from "@/components/MotionButton"
import clsx from "clsx"
import { motion } from "framer-motion"
import { memo, useId, type CSSProperties, type ReactNode } from "react"

type LevelProps = {
  level: ReportLevel
  text: string
}

/** 等級：一顆色點加文字 */
export const Level = memo(({ level, text }: LevelProps) => {
  /** 換成目前顯示的文字 */
  const { t } = useReport()

  return (
    <span className={`report-level report-level--${level}`}>
      <i />
      {t(text)}
    </span>
  )
})

type TierProps = {
  /** 分級代號 */
  code: string
}

/** 出處分級的代號 */
export const Tier = memo(({ code }: TierProps) => {
  /** 換成目前顯示的文字 & 分級名稱 */
  const { t, tiers } = useReport()

  return (
    <span
      className={`report-tier report-tier--${code}`}
      title={t(tiers[code] ?? "")}
    >
      {code}
    </span>
  )
})

type BulletsProps = {
  items: ReportBullet[]
}

/** 條列：一條一句，後面可以帶出處 */
export const Bullets = memo(({ items }: BulletsProps) => (
  <ul className="report-list">
    {items.map((item, index) => {
      const [text, src] = typeof item === "string" ? [item, []] : item
      return (
        <li key={index}>
          <Rich text={text} /> {src.length > 0 && <Sources ids={src} />}
        </li>
      )
    })}
  </ul>
))

type ChipsProps<Value extends string> = {
  /** 這組按鈕在做什麼，給讀屏用 */
  label: string
  items: {
    value: Value
    label: string
    /** 名稱後面的數量 */
    count?: number
    /** 名稱前面的色點 */
    color?: ReportColor
    /** 名稱前面的分級代號 */
    tier?: string
  }[]
  value: Value
  onChange: (value: Value) => void
  /** 排成頁籤的樣子 */
  isTabs?: boolean
  /** 往下捲時貼在內容頂端 */
  isSticky?: boolean
}

/** 一排可以切換的膠囊：篩選或頁籤 */
export const Chips = <Value extends string>({
  label,
  items,
  value,
  onChange,
  isTabs,
  isSticky,
}: ChipsProps<Value>) => {
  /** 換成目前顯示的文字 */
  const { t } = useReport()
  /** 這一排選中底的編號 */
  const layoutId = useId()

  return (
    <div
      className={clsx(
        "report-chips",
        isTabs && "report-chips--tabs",
        isSticky && "report-chips--sticky",
      )}
      role="group"
      aria-label={t(label)}
    >
      {items.map((item) => (
        <MotionButton
          key={item.value}
          className={clsx(
            "report-chipBtn",
            item.value === value && "report-chipBtn--on",
          )}
          aria-pressed={item.value === value}
          onClick={() => onChange(item.value)}
        >
          {item.value === value && (
            <motion.span
              className="report-chipBtnBg"
              layoutId={layoutId}
              transition={REPORT_NAV_MOVE}
            />
          )}
          <span className="report-chipBtnText">
            {item.color && (
              <i
                className="report-chipBtnDot"
                style={{ background: getReportColor(item.color) }}
              />
            )}
            {item.tier && <Tier code={item.tier} />}
            {t(item.label)}
            {item.count !== undefined && <b>{item.count}</b>}
          </span>
        </MotionButton>
      ))}
    </div>
  )
}

type StepsProps = {
  items: {
    /** 不給圖示就標第幾步 */
    icon?: string
    title: string
    /** 照富文字的記號寫 */
    text: string
  }[]
}

/** 一串相連的步驟 */
export const Steps = memo(({ items }: StepsProps) => {
  /** 換成目前顯示的文字 */
  const { t } = useReport()

  return (
    <div
      className="report-steps"
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
    >
      {items.map((item, index) => (
        <div key={item.title} className="report-step">
          <b className="report-stepTitle">
            {item.icon ? (
              <Icon name={item.icon} />
            ) : (
              <span className="report-stepNo">{index + 1}</span>
            )}
            {t(item.title)}
          </b>
          <Rich text={item.text} />
        </div>
      ))}
    </div>
  )
})

type DefListProps = {
  items: {
    /** 名稱前面的分級代號 */
    tier?: string
    term: string
    /** 照富文字的記號寫 */
    text: string
  }[]
}

/** 名稱與說明對照 */
export const DefList = memo(({ items }: DefListProps) => {
  /** 換成目前顯示的文字 */
  const { t } = useReport()

  return (
    <dl className="report-defs">
      {items.map((item) => (
        <div key={item.term} className="report-def">
          <dt>
            {item.tier && <Tier code={item.tier} />}
            {t(item.term)}
          </dt>
          <dd>
            <Rich text={item.text} />
          </dd>
        </div>
      ))}
    </dl>
  )
})

type ColsProps = {
  /** 一列幾欄 */
  cols: number
  children: ReactNode
}

/** 等寬的幾欄 */
export const Cols = memo(({ cols, children }: ColsProps) => {
  /** 欄寬 */
  const style: CSSProperties = {
    gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
  }

  return (
    <div className="report-cols" style={style}>
      {children}
    </div>
  )
})

type ListCardProps = {
  /** 標題前的大字母 */
  letter?: string
  icon?: string
  title: string
  /** 標題下的小字 */
  sub?: string
  /** 標題右邊的等級 */
  level?: { k: ReportLevel; t: string }
  items?: ReportBullet[]
  /** 外觀或位置的變體，接在 report-listCard-- 後面 */
  variant?: string
  children?: ReactNode
}

/** 帶標題的條列卡 */
export const ListCard = memo(
  ({
    letter,
    icon,
    title,
    sub,
    level,
    items,
    variant,
    children,
  }: ListCardProps) => {
    /** 換成目前顯示的文字 */
    const { t } = useReport()

    return (
      <div
        className={clsx(
          "report-listCard",
          variant && `report-listCard--${variant}`,
        )}
      >
        <div className="report-listCardHead">
          {letter && <span className="report-listCardLetter">{letter}</span>}
          {icon && <Icon name={icon} />}
          <b>
            {t(title)}
            {sub && <small>{t(sub)}</small>}
          </b>
          {level && <Level level={level.k} text={level.t} />}
        </div>
        {items && <Bullets items={items} />}
        {children}
      </div>
    )
  },
)

type LabelCardsProps = {
  items: {
    /** 上面的小標 */
    label: string
    /** 一段話，照富文字的記號寫 */
    text?: string
    /** 幾條條列 */
    list?: string[]
  }[]
}

/** 兩欄的小標卡：一格一個小標配一段話或幾條條列 */
export const LabelCards = memo(({ items }: LabelCardsProps) => {
  /** 換成目前顯示的文字 */
  const { t } = useReport()

  return (
    <div className="report-labelCards">
      {items.map((item) => (
        <div key={item.label} className="report-labelCard">
          <b className="report-labelCardLabel">{t(item.label)}</b>
          {item.text && <Rich text={item.text} />}
          {item.list && <Bullets items={item.list} />}
        </div>
      ))}
    </div>
  )
})

type DateCardsProps = {
  items: {
    date: string
    /** 日期旁的膠囊 */
    pill?: PillProps
    /** 已經過了 */
    isPast?: boolean
    /** 照富文字的記號寫 */
    text: string
  }[]
}

/** 日期卡：一格一個日期配一件事 */
export const DateCards = memo(({ items }: DateCardsProps) => {
  /** 換成目前顯示的文字 */
  const { t } = useReport()

  return (
    <div className="report-dates">
      {items.map((item) => (
        <div
          key={item.date + item.text}
          className={clsx("report-date", item.isPast && "report-date--past")}
        >
          <div className="report-dateDay">
            {t(item.date)}
            {item.pill && <Pill {...item.pill} />}
          </div>
          <Rich text={item.text} />
        </div>
      ))}
    </div>
  )
})

type SplitProps = {
  children: ReactNode
}

/** 左右兩欄並排 */
export const Split = memo(({ children }: SplitProps) => (
  <div className="report-two">{children}</div>
))
