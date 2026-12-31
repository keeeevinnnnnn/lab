import { getSpecIndexKey, toSpecTarget } from "../../constants"
import { SpecContext, useSpec } from "../../context"
import { usePeek } from "../../peekContext"
import { findSpecTarget } from "../../specIndex"
import type {
  SpecItem,
  SpecQuote,
  SpecRefTarget,
  SpecSection,
} from "../../types"
import Backlinks from "../Backlinks"
import Block from "../Block"
import PeekLink from "../PeekLink"
import Rich from "../Rich"
import RowMark from "../RowMark"
import {
  getPeekColumns,
  getPeekColWidths,
  getPeekGroups,
  getPeekMoreText,
  getPeekTone,
  PEEK_CUT_OVER,
} from "./constants"
import styles from "./index.module.scss"
import {
  Fragment,
  memo,
  useLayoutEffect,
  useMemo,
  useRef,
  type CSSProperties,
} from "react"

type PeekRowsProps = {
  /** 欄名一樣的幾列 */
  quotes: SpecQuote[]
}

/** 規則表的幾列原文：欄名在上，內容在下 */
export const PeekRows = memo(({ quotes }: PeekRowsProps) => {
  const [first] = quotes
  if (!first) return null

  const { head, versions } = first
  /** 要列出哪幾欄 */
  const columns = getPeekColumns(quotes)
  /** 還沒決定的標記放在哪一欄：新字下面，其次第一欄 */
  const after = versions?.after ?? 0
  const markAt = columns.includes(after) ? after : columns[0]
  const cssVars = {
    "--peek-cols": getPeekColWidths(quotes, columns),
  } as CSSProperties

  return (
    <div className={styles.peekRows} style={cssVars}>
      {quotes.map((quote) => {
        const { cells, isPending } = quote
        return (
          <dl key={cells.join()} className="peekRows-row">
            {columns.map((at, i) => {
              const tone = getPeekTone(quote, at)
              const style = { "--peek-at": i + 1 } as CSSProperties
              return (
                <Fragment key={at}>
                  <dt style={style}>{head[at]}</dt>
                  <dd
                    style={style}
                    className={tone && `peekRows-cell--${tone}`}
                  >
                    <Rich text={cells[at] ?? ""} isSlashBreak={!!versions} />
                    {at === markAt && (
                      <RowMark cells={cells} isPending={isPending} />
                    )}
                  </dd>
                </Fragment>
              )
            })}
          </dl>
        )
      })}
    </div>
  )
})

PeekRows.displayName = "PeekRows"

type PeekItemProps = {
  item: SpecItem
  /** 編號跟章號一樣的小節：這一章開頭的說明 */
  summary?: string
  /** 編號跟章號一樣的小節：這一章的其他小節 */
  others: SpecItem[]
}

/** 一整節的內容：很長的先露一段，再全部打開 */
const PeekItem = memo(({ item, summary, others }: PeekItemProps) => {
  /** 自己畫的小節 */
  const { renderBoard } = useSpec()
  /** 已經全部打開 & 全部打開 */
  const { isAll, onAll } = usePeek() ?? {}
  /** 裝內容的框 */
  const boxRef = useRef<HTMLDivElement>(null)

  const { no, isBoard, blocks } = item

  // 內容太高 → 先露一段
  useLayoutEffect(() => {
    const box = boxRef.current
    const height = box?.firstElementChild?.scrollHeight ?? 0
    const limit = isBoard ? PEEK_CUT_OVER.board : PEEK_CUT_OVER.text
    box?.toggleAttribute("data-cut", !isAll && height > limit)
  }, [isAll, isBoard])

  return (
    <div className={styles.peekItem}>
      <div ref={boxRef} className="peekItem-cut">
        <div className="peekItem-body">
          {isBoard ? (
            renderBoard?.(no)
          ) : (
            <>
              {/* 這一章開頭的說明：編號跟章號一樣才顯示 */}
              {summary && <Block block={{ type: "text", text: summary }} />}
              {blocks.map((block, i) => (
                <Block key={i} block={block} />
              ))}
              {/* 別章指回這一節的事：有才顯示 */}
              <Backlinks />
            </>
          )}
          {/* 這一章的其他小節：編號跟章號一樣才顯示 */}
          {others.length > 0 && (
            <ul className="peekItem-others">
              {others.map((it) => (
                <li key={it.no}>
                  <PeekLink target={toSpecTarget(it.no)}>
                    <b>{it.no}</b>
                    {it.title}
                  </PeekLink>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <button type="button" className="peekItem-more" onClick={onAll}>
        {getPeekMoreText(item)}
      </button>
    </div>
  )
})

PeekItem.displayName = "PeekItem"

type PeekContentProps = {
  /** 參照指到哪 */
  target: SpecRefTarget
  /** 整份規格內容 */
  sections: SpecSection[]
}

/** 參照指到的原文：指到列的帶出那幾列，指到整節的帶出整節，字都從本文取 */
const PeekContent = memo(({ target, sections }: PeekContentProps) => {
  const spec = useSpec()
  const { index } = spec

  /** 指到哪一節、哪幾列 */
  const { no, rows } = index ? findSpecTarget(index.rowOwners, target) : target
  /** 那幾列的原文 */
  const quotes = [
    ...new Set(
      rows.flatMap((row) => index?.quotes.get(getSpecIndexKey(no, row)) ?? []),
    ),
  ]
  /** 那一節在哪一章 */
  const section = sections.find(({ items }) => items.some((it) => it.no === no))
  const item = section?.items.find((it) => it.no === no)
  /** 編號跟章號一樣的小節代表整章 */
  const chapter = section?.no === no ? section : undefined
  const others = chapter?.items.filter((it) => it !== item) ?? []

  /** 裡面的內容算在它原本的小節上，畫面不能從這裡換 */
  const value = useMemo(
    () => ({
      ...spec,
      isPeek: true,
      itemNo: no,
      hostNo: spec.itemNo,
      sceneKey: null,
      echoKey: null,
      onPick: () => undefined,
    }),
    [spec, no],
  )

  return (
    <SpecContext.Provider value={value}>
      {quotes.length > 0
        ? getPeekGroups(quotes).map((group) => (
            <PeekRows key={group[0]?.head.join()} quotes={group} />
          ))
        : item && (
            <PeekItem item={item} summary={chapter?.summary} others={others} />
          )}
    </SpecContext.Provider>
  )
})

PeekContent.displayName = "PeekContent"

export default PeekContent
