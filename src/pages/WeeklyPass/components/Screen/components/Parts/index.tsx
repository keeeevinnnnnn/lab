import {
  WEEKLY_PASS_DAYS,
  WEEKLY_PASS_ICON_TEXT,
  WEEKLY_PASS_MECHANICS,
  getWeeklyPassDayLook,
} from "../../../../constants"
import type {
  WeeklyPassPart,
  WeeklyPassPrize,
  WeeklyPassSceneKey,
} from "../../../../types"
import Tap from "@/components/SpecPage/components/Tap"
import clsx from "clsx"
import type { ReactNode } from "react"

type PartProps = {
  /** 這是哪一塊 */
  name: WeeklyPassPart
  /** 正在講的那一塊 */
  focus?: WeeklyPassPart
  className?: string
  children: ReactNode
}

/** 一頁裡的一塊：框外標註靠它找位置，正在講的那一塊框起來 */
export const Part = ({ name, focus, className, children }: PartProps) => (
  <div
    className={clsx(
      className,
      "wpScreen-part",
      name === focus && "wpScreen-part--on",
    )}
    data-part={name}
  >
    {children}
  </div>
)

type PrizeIconProps = {
  /** 哪一份獎勵 */
  prize: WeeklyPassPrize
  /** 用在大獎上，換成金色 */
  isGold?: boolean
}

/** 獎勵圖示：照獎勵類型換字與顏色 */
export const PrizeIcon = ({ prize, isGold }: PrizeIconProps) => (
  <i
    className={clsx(
      "wpScreen-icon",
      `wpScreen-icon--${prize.type}`,
      isGold && "wpScreen-icon--gold",
    )}
  >
    {WEEKLY_PASS_ICON_TEXT[prize.type]}
  </i>
)

type BannerProps = {
  /** 畫面上的鈕按了去哪 */
  taps?: Record<string, WeeklyPassSceneKey | null>
}

/** 頂部 Banner：標題 → Rules → 三步驟 */
export const Banner = ({ taps }: BannerProps) => (
  <div className="wpScreen-banner">
    <div className="wpScreen-bannerTitle">WEEKLY BONUS PASS</div>
    <div className="wpScreen-bannerSub">Rewards All Week!</div>
    <Tap className="wpScreen-bannerRules" to={taps?.Rules} label="Rules">
      Rules
    </Tap>
    <div className="wpScreen-bannerSteps">
      <span>Deposit</span>
      <em>»</em>
      <span>Activate Your 7-Day Pass</span>
      <em>»</em>
      <span>Get Daily Rewards</span>
    </div>
  </div>
)

type DayStripProps = {
  /** 今天是第幾天 */
  today: number
  /** 過去沒拿齊的天數 */
  missed: number[]
  /** 正在看第幾天，不給就不能點、排成一排 */
  view?: number
  /** 畫面上的鈕按了去哪 */
  taps?: Record<string, WeeklyPassSceneKey | null>
}

/** 天數列：1～7 七格 */
export const DayStrip = ({ today, missed, view, taps }: DayStripProps) => (
  <div
    className={clsx(
      "wpScreen-days",
      view === undefined && "wpScreen-days--row",
    )}
  >
    {WEEKLY_PASS_DAYS.map((day) => {
      /** 這一格的樣子 */
      const look = getWeeklyPassDayLook(day, today, missed)

      return (
        <Tap
          key={day}
          className={clsx(
            "wpScreen-day",
            `wpScreen-day--${look}`,
            day === view && "wpScreen-day--view",
          )}
          to={taps?.[`Day ${day}`]}
          label={`Day ${day}`}
        >
          <b>{day}</b>
          {look === "ok" && <i className="wpScreen-dayOk">✓</i>}
          {look === "missed" && <i className="wpScreen-dayMiss">!</i>}
          {look === "today" && <small>TODAY</small>}
          {look === "gold" && <small>GRAND</small>}
        </Tap>
      )
    })}
  </div>
)

/** General Mechanics：頁面最下面的條文 */
export const Mechanics = () => (
  <div className="wpScreen-mech">
    <div className="wpScreen-mechTitle">GENERAL MECHANICS</div>
    {WEEKLY_PASS_MECHANICS.map(([name, text], index) => (
      <p key={name} className="wpScreen-mechLine">
        <b>
          {index + 1}. {name}
        </b>{" "}
        {text}
      </p>
    ))}
  </div>
)
