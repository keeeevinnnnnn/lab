import { useReport } from "../../context"
import type { ReportPillKind } from "../../types"
import Icon from "../Icon"
import clsx from "clsx"
import { memo } from "react"

export type PillProps = {
  kind?: ReportPillKind
  text: string
}

/** 狀態膠囊 */
export const Pill = memo(({ kind = "line", text }: PillProps) => {
  /** 換成目前顯示的文字 */
  const { t } = useReport()

  return <span className={`report-pill report-pill--${kind}`}>{t(text)}</span>
})

type StepperProps = {
  /** 走到第幾格 */
  on: number
  /** 一共幾格 */
  of: number
}

/** 進度格：走到的幾格亮起 */
export const Stepper = memo(({ on, of }: StepperProps) => (
  <span className="report-stepper" aria-hidden>
    {Array.from({ length: of }, (_, index) => (
      <i key={index} className={clsx(index < on && "report-stepper--on")} />
    ))}
  </span>
))

type DotsProps = {
  /** 得到幾分，沒有資料是 null */
  on: number | null
  /** 滿分 */
  of?: number
}

/** 得分圓點，沒有資料畫一條橫線 */
export const Dots = memo(({ on, of = 3 }: DotsProps) => {
  if (on === null) return <>—</>

  return (
    <span className="report-dots" title={`${on}/${of}`}>
      {Array.from({ length: of }, (_, index) => (
        <i key={index} className={clsx(index < on && "report-dots--on")} />
      ))}
    </span>
  )
})

/**
 * 有無記號：
 * y → 有
 * n → 沒有
 * m → 部分
 */
export type MarkKind = "y" | "n" | "m"

type MarkProps = {
  kind: MarkKind
}

/** 表格裡的有無記號 */
export const Mark = memo(({ kind }: MarkProps) => (
  <Icon
    name={{ y: "check", n: "x", m: "minus" }[kind]}
    className={`report-markIcon report-markIcon--${kind}`}
  />
))

type NumProps = {
  /** 編號 */
  no: string
}

/** 圓圈編號 */
export const Num = memo(({ no }: NumProps) => (
  <span className="report-num">{no}</span>
))
