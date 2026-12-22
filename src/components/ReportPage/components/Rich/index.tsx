import { REPORT_RICH_PATTERN, REPORT_TAG_LABEL } from "../../constants"
import { useReport } from "../../context"
import type { ReportTagKind } from "../../types"
import { Dots, Mark, Num, Pill, Stepper } from "../Marks"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { memo, type MouseEvent } from "react"
import { Link } from "react-router-dom"

type TagProps = {
  kind: ReportTagKind
}

/** 數字後面的小標籤：披露、推算、判斷 */
export const Tag = memo(({ kind }: TagProps) => {
  /** 換成目前顯示的文字 */
  const { t } = useReport()

  return (
    <span className={`report-tag report-tag--${kind}`}>
      {t(REPORT_TAG_LABEL[kind])}
    </span>
  )
})

type SourceChipProps = {
  /** 出處編號 */
  id: string
}

/** 出處標籤：點了在旁邊開浮層 */
const SourceChip = memo(({ id }: SourceChipProps) => {
  /** 正在看的出處 & 開浮層 */
  const { openSourceId, onSource } = useReport()

  /** 點標籤 → 開這一條的浮層 */
  const handleClick = useMemoizedFn((event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation()
    onSource(id, event.currentTarget)
  })

  return (
    <button
      type="button"
      className={clsx("report-chip", id === openSourceId && "report-chip--on")}
      onClick={handleClick}
    >
      {id}
    </button>
  )
})

type SourcesProps = {
  /** 出處編號 */
  ids: string[]
}

/** 一排出處標籤 */
export const Sources = memo(({ ids }: SourcesProps) => (
  <>
    {ids.map((id) => (
      <SourceChip key={id} id={id} />
    ))}
  </>
))

type TokenProps = {
  /** 一個記號，連同它的括號 */
  token: string
}

/** 富文字裡的一個記號 */
const Token = ({ token }: TokenProps) => {
  /** 換成目前顯示的文字 & 網址開頭 */
  const { t, basePath } = useReport()

  if (token === "\n") return <br />
  if (token.startsWith("[["))
    return <Sources ids={token.slice(2, -2).split(",")} />
  if (token.startsWith("**")) return <b>{t(token.slice(2, -2))}</b>
  if (token.startsWith("=="))
    return <mark className="report-mark">{t(token.slice(2, -2))}</mark>
  if (token.startsWith("`")) return <code>{t(token.slice(1, -1))}</code>
  if (token.startsWith("(→")) {
    const [to, label] = token.slice(2, -1).split("|")
    return (
      <Link className="report-link" to={`${basePath}/${to}`}>
        {t(label)}
      </Link>
    )
  }
  if (token.startsWith("~~"))
    return <small className="report-small">{t(token.slice(2, -2))}</small>
  // 剩下的是大括號
  const inner = token.slice(1, -1)
  if (inner === "p" || inner === "d" || inner === "j")
    return <Tag kind={inner} />
  if (inner === "y" || inner === "n" || inner === "m")
    return <Mark kind={inner} />
  if (inner.startsWith("dots|")) {
    const score = inner.slice(5)
    return <Dots on={score === "-" ? null : Number(score)} />
  }
  if (inner.startsWith("step|")) {
    const [on, of] = inner.slice(5).split("/")
    return <Stepper on={Number(on)} of={Number(of)} />
  }
  if (inner.startsWith("#|")) return <Num no={inner.slice(2)} />
  if (inner.startsWith("solid|"))
    return <Pill kind="solid" text={inner.slice(6)} />
  if (inner.startsWith("line|"))
    return <Pill kind="line" text={inner.slice(5)} />
  if (inner.startsWith("dash|"))
    return <Pill kind="dash" text={inner.slice(5)} />

  return (
    <span className={inner.startsWith("+") ? "report-up" : "report-down"}>
      {t(inner.slice(2))}
    </span>
  )
}

type RichProps = {
  /** 帶記號的文字，記號見 REPORT_RICH_PATTERN */
  text: string
}

/** 報表裡的一段文字 */
const Rich = memo(({ text }: RichProps) => {
  /** 換成目前顯示的文字 */
  const { t } = useReport()

  return (
    <>
      {text
        .split(REPORT_RICH_PATTERN)
        .map((part, index) =>
          index % 2 ? <Token key={index} token={part} /> : t(part),
        )}
    </>
  )
})

export default Rich
