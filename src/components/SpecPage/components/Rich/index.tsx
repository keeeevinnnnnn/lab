import {
  getSpecHeadPunct,
  getSpecIndexKey,
  getSpecRefChip,
  getSpecRefText,
  parseSpecRef,
  SPEC_BOLD_PATTERN,
  SPEC_REF_PATTERN,
  stopSpecClick,
} from "../../constants"
import { useSpec } from "../../context"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { Fragment, memo, useState, type FC, type MouseEvent } from "react"

type RefProps = {
  /** 參照記號裡的字 */
  token: string
  /** 這顆參照的原文正攤開在這一行下面 */
  isOpen: boolean
  /** 攤開或收起這顆參照的原文 */
  onToggle: (token: string) => void
}

/** 參照：指到列的點了原地攤開那一列的原文，指到整節的點了跳過去，別章的只顯示 */
const Ref = memo(({ token, isOpen, onToggle }: RefProps) => {
  /** 這一頁有的小節編號 & 跳過去 */
  const { isBook, localRefs, index, onJump } = useSpec()

  /** 指到哪一節、哪一列 */
  const target = parseSpecRef(token)
  /** 那一列的原文帶得出來 */
  const hasQuote = index?.quotes.has(getSpecIndexKey(target.no, target.row))
  /** 寫成短籤：編號加一個短名字 */
  const isChip = !!isBook && !target.isBare
  /** 畫面上的字 */
  const text = isChip ? (
    <>
      <b className="specSection-refNo">{target.no}</b>
      {getSpecRefChip(target)}
    </>
  ) : (
    getSpecRefText(target)
  )

  /** 點參照 → 帶得出原文就原地攤開，不然跳到那個小節或那一列，記下是從哪一列點的 */
  const handleClick = useMemoizedFn((event: MouseEvent<HTMLElement>) => {
    event.stopPropagation()
    if (hasQuote) return onToggle(token)
    const el = event.currentTarget
    onJump(target.no, { el: el.closest("tr, li, p") ?? el }, target.row)
  })

  if (!localRefs.has(target.no))
    return (
      <span
        className={clsx(
          "specSection-ref specSection-ref--out",
          isChip && "specSection-ref--chip",
        )}
        onClick={stopSpecClick}
      >
        {text}
      </span>
    )

  return (
    <button
      type="button"
      className={clsx(
        "specSection-ref",
        isChip && "specSection-ref--chip",
        target.row && !isChip && "specSection-ref--row",
        target.isBare && "specSection-ref--bare",
        hasQuote && "specSection-ref--quote",
        isOpen && "specSection-ref--open",
      )}
      title={isChip ? target.row : undefined}
      aria-expanded={hasQuote ? isOpen : undefined}
      onClick={handleClick}
    >
      {text}
    </button>
  )
})

type QuoteProps = {
  /** 參照記號裡的字 */
  token: string
}

/** 參照指到的那一列的原文：出處 → 每一欄 → 去那一節 */
const Quote = memo(({ token }: QuoteProps) => {
  /** 整份內容的索引 & 跳過去 */
  const { index, onJump } = useSpec()

  /** 指到哪一節、哪一列 */
  const target = parseSpecRef(token)
  /** 那一列的原文 */
  const quote = index?.quotes.get(getSpecIndexKey(target.no, target.row))

  /** 點「到那一節看」→ 跳到那一列，記下是從哪一列點的 */
  const handleGo = useMemoizedFn((event: MouseEvent<HTMLElement>) => {
    event.stopPropagation()
    const el = event.currentTarget
    onJump(target.no, { el: el.closest("tr, li, p") ?? el }, target.row)
  })

  if (!quote) return null

  return (
    <span className="specSection-quote" onClick={stopSpecClick}>
      {/* 出處 */}
      <span className="specSection-quoteHead">
        <b className="specSection-quoteNo">{quote.no}</b>
        {quote.title}
        <span className="specSection-quoteNote">原文帶入</span>
      </span>

      {/* 那一列的每一欄 */}
      {quote.cells.map((cell, i) => (
        <span key={i} className="specSection-quoteCell">
          <span className="specSection-quoteLabel">{quote.head[i]}</span>
          <span className="specSection-quoteText">
            <Rich text={cell} />
          </span>
        </span>
      ))}

      <button type="button" className="specSection-quoteGo" onClick={handleGo}>
        到 {quote.no} 看這一列 ›
      </button>
    </span>
  )
})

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

type LineProps = {
  /** 一行規格文字，記號還沒拆 */
  line: string
  /** 斜線後面可以換行 */
  isSlashBreak?: boolean
}

/** 規格文字的一行：參照攤開的原文接在這一行下面 */
const Line = memo(({ line, isSlashBreak }: LineProps) => {
  /** 攤開的是哪一顆參照 */
  const [openToken, setOpenToken] = useState<string>()

  const isBullet = line.startsWith("· ")
  const parts = (isBullet ? line.slice(2) : line).split(SPEC_REF_PATTERN)

  /** 點參照 → 攤開它的原文，再點一次收起 */
  const handleToggle = useMemoizedFn((token: string) =>
    setOpenToken((prev) => (prev === token ? undefined : token)),
  )

  return (
    <span
      className={clsx(
        "specSection-line",
        isBullet && "specSection-line--bullet",
      )}
    >
      {parts.map((part, i) => {
        // 參照 & 緊跟在後面的標點
        if (i % 2)
          return (
            <span key={i} className="specSection-refWrap">
              <Ref
                token={part}
                isOpen={part === openToken}
                onToggle={handleToggle}
              />
              {getSpecHeadPunct(parts[i + 1])}
            </span>
          )
        // 開頭的標點已經跟前面的參照放在一起
        const rest = i ? part.slice(getSpecHeadPunct(part).length) : part
        return rest.split(SPEC_BOLD_PATTERN).map((piece, j) => {
          const key = `${i}-${j}`
          const text = isSlashBreak ? (
            <SlashText key={key} text={piece} />
          ) : (
            piece
          )
          return j % 2 ? <b key={key}>{text}</b> : text
        })
      })}
      {openToken && <Quote token={openToken} />}
    </span>
  )
})

type RichProps = {
  /**
   * 規格文字的記號：
   * \n → 換行
   * 行首「· 」 → 條列
   * [[編號]] → 參照整節
   * [[編號#列名]] → 參照那一節規則表的某一列，[[編號#列名|短稱]] 畫面上用短稱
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

export default Rich
