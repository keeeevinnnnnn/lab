import {
  getSpecHeadPunct,
  getSpecLinkName,
  getSpecRefText,
  parseSpecRef,
  SPEC_BOLD_PATTERN,
  SPEC_CHIP_PATTERN,
  SPEC_REF_PATTERN,
  SPEC_SMALL_MARK,
  stopSpecClick,
} from "../../constants"
import { useSpec } from "../../context"
import { usePeek } from "../../peekContext"
import PeekHost from "../PeekHost"
import PeekLink from "../PeekLink"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { Fragment, memo, type FC, type MouseEvent } from "react"

type RefProps = {
  /** 參照記號裡的字 */
  token: string
}

/** 參照：讀本外殼在下面打開原文，三欄外殼跳過去；別章的只顯示 */
const Ref = memo(({ token }: RefProps) => {
  /** 這一頁有的小節編號、現在畫的是哪一節 & 跳過去 */
  const { renderPeek, localRefs, index, itemNo, hostNo, onJump } = useSpec()

  /** 指到哪一節、哪一列 */
  const target = parseSpecRef(token)
  const { no, row, isBare } = target

  /** 點參照 → 跳到那個小節或那一列，記下是從哪一列點的 */
  const handleClick = useMemoizedFn((event: MouseEvent<HTMLElement>) => {
    event.stopPropagation()
    const el = event.currentTarget
    onJump(no, { el: el.closest("tr, li, p") ?? el }, row)
  })

  if (!localRefs.has(no))
    return (
      <span
        className="specSection-ref specSection-ref--out"
        onClick={stopSpecClick}
      >
        {getSpecRefText(target)}
      </span>
    )

  // 指的就是正在讀的這一節 → 沒有東西可以打開
  if (renderPeek && !row && (no === itemNo || no === hostNo))
    return <span className="specSection-refHere">{no}（就是這裡）</span>

  if (renderPeek)
    return (
      <PeekLink target={target} title={row ?? index?.names.get(no)}>
        {isBare ? (
          no
        ) : (
          <>
            <b>{no}</b>
            {getSpecLinkName(target, index)}
          </>
        )}
      </PeekLink>
    )

  return (
    <button
      type="button"
      className={clsx(
        "specSection-ref",
        row && "specSection-ref--row",
        isBare && "specSection-ref--bare",
      )}
      onClick={handleClick}
    >
      {getSpecRefText(target)}
    </button>
  )
})

Ref.displayName = "Ref"

type SlashTextProps = {
  text: string
}

/** 斜線後面可以換行的字：很長的欄名才不會把表格撐開 */
const SlashText = memo(({ text }: SlashTextProps) =>
  text.split("/").map((piece, i) => (
    <Fragment key={i}>
      {i > 0 && (
        <>
          /<wbr />
        </>
      )}
      {piece}
    </Fragment>
  )),
)

SlashText.displayName = "SlashText"

type LineProps = {
  /** 一行規格文字，記號還沒拆 */
  line: string
  /** 斜線後面可以換行 */
  isSlashBreak?: boolean
}

/** 規格文字的一行 */
const Line = memo(({ line, isSlashBreak }: LineProps) => {
  /** 參照會原地打開 */
  const { renderPeek } = useSpec()
  /** 外層已經有地方可以打開 */
  const outer = usePeek()

  /** 整行是一顆小籤：種類 & 上面的字 */
  const [, tone, label] = line.match(SPEC_CHIP_PATTERN) ?? []
  if (tone)
    return (
      <span className="specSection-line">
        <span className={`specSection-chip specSection-chip--${tone}`}>
          {label}
        </span>
      </span>
    )

  const isBullet = line.startsWith("· ")
  const isSmall = line.startsWith(SPEC_SMALL_MARK)
  const parts = (isBullet || isSmall ? line.slice(2) : line).split(
    SPEC_REF_PATTERN,
  )

  const text = (
    <span
      className={clsx(
        "specSection-line",
        isBullet && "specSection-line--bullet",
        isSmall && "specSection-line--small",
        isSmall && !parts[0] && "specSection-line--link",
      )}
    >
      {parts.map((part, i) => {
        // 參照 & 緊跟在後面的標點
        if (i % 2)
          return (
            <span key={i} className="specSection-refWrap">
              <Ref token={part} />
              {getSpecHeadPunct(parts[i + 1])}
            </span>
          )
        // 開頭的標點已經跟前面的參照放在一起
        const rest = i ? part.slice(getSpecHeadPunct(part).length) : part
        return rest.split(SPEC_BOLD_PATTERN).map((piece, j) => {
          const key = `${i}-${j}`
          const words = isSlashBreak ? (
            <SlashText key={key} text={piece} />
          ) : (
            piece
          )
          return j % 2 ? <b key={key}>{words}</b> : words
        })
      })}
    </span>
  )

  if (!renderPeek || outer || parts.length === 1) return text

  // 不在表格裡的一行 → 這一行的參照在它下面打開
  return <PeekHost>{text}</PeekHost>
})

Line.displayName = "Line"

type RichProps = {
  /**
   * 規格文字的記號：
   * \n → 換行
   * 行首「· 」 → 條列
   * 行首「> 」 → 小字，接在別的字後面；放在規則表第一格時不算列名
   * {{add|新增一筆}} → 小籤，自己佔一行：add 新增、edit 改原本的、reuse 用已有的
   * [[編號]] → 參照整節
   * [[編號#列名]] → 參照那一節規則表的某一列，[[編號#列名|短稱]] 畫面上用短稱
   * [[編號#列名#列名]] → 參照同一節的好幾列
   * [[編號#列名 → 新字]] → 同名的幾列指定其中一列
   * [[=編號]] → 只顯示編號的連結，總覽表的列名用
   * **文字** → 粗體
   */
  text: string
  /** 斜線後面可以換行 */
  isSlashBreak?: boolean
}

/** 規格裡的一段文字 */
const Rich: FC<RichProps> = memo(({ text, isSlashBreak }) => (
  <>
    {text.split("\n").map((line, index) => (
      <Line key={index} line={line} isSlashBreak={isSlashBreak} />
    ))}
  </>
))

Rich.displayName = "Rich"

export default Rich
