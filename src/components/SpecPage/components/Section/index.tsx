import {
  getSpecIndexKey,
  getSpecRowKey,
  getSpecRowNo,
  getSpecStackAt,
  getSpecVersionClass,
  isSpecIndexCell,
  isSpecShortCell,
  SPEC_CHAPTER_HUE_COUNT,
  SPEC_VAR_PATTERN,
} from "../../constants"
import { SpecContext, useSpec } from "../../context"
import type {
  SpecBlock,
  SpecJumpFrom,
  SpecPickFrom,
  SpecSection,
} from "../../types"
import Backlinks from "../Backlinks"
import Choice from "../Choice"
import Compare from "../Compare"
import CopyLink from "../CopyLink"
import History from "../History"
import Journey from "../Journey"
import Plans from "../Plans"
import Play from "../Play"
import Rich from "../Rich"
import Steps from "../Steps"
import Switches from "../Switches"
import VersionHead from "../VersionHead"
import styles from "./index.module.scss"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { memo, useId, useMemo, type ReactNode } from "react"

type SceneRowProps = {
  /** 這一列對應的畫面，沒有就不能點 */
  scene?: string
  /** 這一列的小節編號，給參照跳過來用 */
  no?: string
  /** 這一列的名字，給指到列的參照跳過來用 */
  rowKey?: string
  children: ReactNode
}

/** 規則表的一列：帶畫面的可以點，最右邊多一顆看畫面的小鈕 */
const SceneRow = ({ scene, no, rowKey, children }: SceneRowProps) => {
  /** 右側畫面目前的情境 & 換畫面 */
  const { isBook, sceneKey, echoKey, sourceRow, onPick } = useSpec()
  /** 這一列自己的代號 */
  const rowId = useId()

  /** 右側這張畫面對得上這一列 */
  const isShown = !!scene && scene === (sceneKey ?? echoKey)
  /** 讀者點的就是這一列；同一節不是從表格點的（步驟、示意畫面上的鈕）就每一列都算 */
  const isActive =
    !!scene && scene === sceneKey && (!sourceRow || sourceRow === rowId)

  /** 點這一列 → 畫面換成它的情境 */
  const handleClick = useMemoizedFn(() => {
    if (scene) onPick(scene, { row: rowId })
  })

  return (
    <tr
      id={scene && rowId}
      data-item={no}
      data-row={rowKey}
      className={clsx(
        scene && "specSection-row--link",
        isActive && "specSection-row--active",
        isBook && "specSection-row--quiet",
      )}
      onClick={scene ? handleClick : undefined}
    >
      {children}
      <td>{scene && <Play active={isActive} echo={isShown} />}</td>
    </tr>
  )
}

type RowMarkProps = {
  /** 這一列的名字 */
  rowKey: string
}

/** 規則表的一列還有事沒定：列名下標一顆，新舊對照的表標在新字下面，沒有就不顯示 */
const RowMark = ({ rowKey }: RowMarkProps) => {
  /** 現在畫的小節 & 整份內容的索引 */
  const { itemNo, index } = useSpec()
  /** 指回這一列的每一句 */
  const links = itemNo
    ? index?.backlinks.get(getSpecIndexKey(itemNo, rowKey))
    : undefined

  if (!links?.length) return null

  return (
    <span
      className="specSection-rowMark"
      title={links.map((link) => `${link.name}：${link.text}`).join("\n")}
    >
      {links[0]?.label}
    </span>
  )
}

type BlockProps = {
  /** 規格內容的一塊 */
  block: SpecBlock
}

/** 規格內容的一塊，照種類畫 */
const Block = ({ block }: BlockProps) => {
  /** 狀態圖例的樣本 */
  const { samples } = useSpec()

  if (block.type === "text") {
    const text = (
      <p className="specSection-text">
        <Rich text={block.text} />
      </p>
    )
    if (!block.tag) return text

    return (
      <div className="specSection-tagged">
        <span className={`specSection-tag specSection-tag--${block.tag.tone}`}>
          {block.tag.label}
        </span>
        {block.text && text}
      </div>
    )
  }

  if (block.type === "notes")
    return (
      <ul className="specSection-notes">
        {block.items.map((note) => (
          <li key={note} className="specSection-text">
            <Rich text={note} />
          </li>
        ))}
      </ul>
    )

  if (block.type === "conditions")
    return (
      <div className="specSection-group">
        <p className="specSection-text">{block.lead}</p>
        <ol className="specSection-steps">
          {block.items.map((text, i) => (
            <li key={text} className="specSection-step">
              <span className="specSection-stepNo">{i + 1}</span>
              <span>
                <Rich text={text} />
              </span>
            </li>
          ))}
        </ol>
      </div>
    )

  if (block.type === "template")
    return (
      <div className="specSection-template">
        <span className="specSection-templateLead">{block.lead}</span>
        {/* 文案本體，變數標出來 */}
        <div className="specSection-code">
          {block.lines.map((line) => (
            <div key={line}>
              {line.split(SPEC_VAR_PATTERN).map((part, i) =>
                i % 2 ? (
                  <span key={i} className="specSection-var">
                    {part}
                  </span>
                ) : (
                  part
                ),
              )}
            </div>
          ))}
        </div>
        {/* 每個變數是什麼 */}
        {block.vars.map((item) => (
          <div key={item.names.join()} className="specSection-varRow">
            <span className="specSection-varNames">
              {item.names.map((name) => (
                <span key={name} className="specSection-var">
                  {name}
                </span>
              ))}
            </span>
            <span className="specSection-text">
              <Rich text={item.text} />
            </span>
          </div>
        ))}
        <p className="specSection-text">
          <Rich text={`例：${block.example}`} />
        </p>
        {block.foot && (
          <p className="specSection-text">
            <Rich text={block.foot} />
          </p>
        )}
      </div>
    )

  if (block.type === "statuses")
    return (
      <div className="specSection-statuses">
        {block.items.map((item) => (
          <div key={item.sample} className="specSection-statusItem">
            {samples[item.sample]}
            <div className="specSection-statusText">
              <span>{item.when}</span>
              <span className="specSection-statusLook">{item.look}</span>
            </div>
          </div>
        ))}
      </div>
    )

  if (block.type === "steps") return <Steps items={block.items} />

  if (block.type === "journey") return <Journey items={block.items} />

  if (block.type === "switches")
    return <Switches items={block.items} cases={block.cases} />

  if (block.type === "choice") return <Choice block={block} />

  if (block.type === "compare") return <Compare block={block} />

  if (block.type === "plans") return <Plans block={block} />

  if (block.type === "matrix")
    return (
      <div className="specSection-tableWrap">
        <table className="specSection-table">
          <thead>
            <tr>
              {block.head.map((name) => (
                <th key={name}>{name}</th>
              ))}
              <th />
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row) => (
              <SceneRow key={row.label} scene={row.scene}>
                <td>{row.label}</td>
                {row.cells.map(([mark, text, sub], i) => (
                  <td key={i}>
                    <span className="specSection-markCell">
                      <i
                        className={clsx(
                          "specSection-mark",
                          `specSection-mark--${mark}`,
                        )}
                      />
                      <span className="specSection-markText">
                        {text}
                        {sub && (
                          <span className="specSection-markSub">{sub}</span>
                        )}
                      </span>
                    </span>
                  </td>
                ))}
              </SceneRow>
            ))}
          </tbody>
        </table>
      </div>
    )

  /** 兩行排法從第幾欄開始疊，-1 是不疊 */
  const stackAt = getSpecStackAt(block.stack, block.rows[0]?.cells[0])
  /** 這張表是新舊對照時，哪一欄是現在、哪一欄是改版後 */
  const { versions } = block

  return (
    <div className="specSection-tableWrap">
      <table
        className={clsx(
          "specSection-table",
          versions && "specSection-table--versions",
          block.head.length > 4 && "specSection-table--wide",
          versions?.isMixed && "specSection-table--mixed",
        )}
      >
        <thead hidden={block.isHeadHidden}>
          <tr>
            {block.head.map((name, i) => {
              if (i === stackAt + 1 && stackAt >= 0) return null
              return (
                <th key={name} className={getSpecVersionClass(versions, i)}>
                  {i === stackAt ? (
                    `${name}／${block.head[i + 1]}`
                  ) : (
                    <VersionHead name={name} versions={versions} index={i} />
                  )}
                </th>
              )
            })}
            <th />
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row) => (
            <SceneRow
              key={row.cells.join()}
              scene={row.scene}
              no={getSpecRowNo(row.cells[0] ?? "")}
              rowKey={getSpecRowKey(row.cells[0] ?? "")}
            >
              {row.cells.map((cell, i) => {
                if (i === stackAt + 1 && stackAt >= 0) return null
                // 兩行排法：這一欄在上，下一欄在下
                if (i === stackAt)
                  return (
                    <td key={i} className="specSection-cell--stack">
                      <span className="specSection-stackMain">
                        <Rich text={cell} />
                      </span>
                      <span className="specSection-stackSub">
                        <Rich text={row.cells[i + 1] ?? ""} />
                      </span>
                    </td>
                  )
                return (
                  <td
                    key={i}
                    className={clsx(
                      row.isSuggested && i === 0 && "specSection-cell--suggest",
                      isSpecShortCell(cell) && "specSection-cell--short",
                      i === 0 &&
                        isSpecIndexCell(cell) &&
                        "specSection-cell--index",
                      getSpecVersionClass(versions, i),
                    )}
                  >
                    <Rich text={cell} isSlashBreak={!!versions} />
                    {i === (versions?.after ?? 0) && (
                      <RowMark rowKey={getSpecRowKey(row.cells[0] ?? "")} />
                    )}
                    {row.isSuggested && i === 0 && (
                      <span className="specSection-suggest">參考做法</span>
                    )}
                    {row.note && i === row.cells.length - 1 && (
                      <History note={row.note} />
                    )}
                  </td>
                )
              })}
            </SceneRow>
          ))}
        </tbody>
      </table>
    </div>
  )
}

type ItemScopeProps = {
  /** 小節編號 */
  no: string
  children: ReactNode
}

/** 一個小節的範圍：裡面點了看畫面或點參照，會帶上這個小節的編號 */
const ItemScope = ({ no, children }: ItemScopeProps) => {
  const spec = useSpec()
  const { sceneKey, sourceNo, onPick, onJump } = spec
  /** 右側這張畫面是從這個小節點的 */
  const isSource = sourceNo === no

  /** 換畫面，出處是這個小節 */
  const handlePick = useMemoizedFn((scene: string, from?: SpecPickFrom) =>
    onPick(scene, { ...from, no }),
  )

  /** 跳到別的小節，原本在讀的是這個小節 */
  const handleJump = useMemoizedFn(
    (target: string, from?: SpecJumpFrom, row?: string) =>
      onJump(target, { ...from, no }, row),
  )

  // 只有出處這個小節標「顯示中」，別的小節對得上同一張的只標一個點
  const value = useMemo(
    () => ({
      ...spec,
      sceneKey: isSource ? sceneKey : null,
      echoKey: isSource ? null : sceneKey,
      itemNo: no,
      onPick: handlePick,
      onJump: handleJump,
    }),
    [spec, isSource, sceneKey, no, handlePick, handleJump],
  )

  return <SpecContext.Provider value={value}>{children}</SpecContext.Provider>
}

/** 整節由頁面自己畫的內容 */
const BoardSlot = () => {
  const { itemNo, renderBoard } = useSpec()
  return itemNo && renderBoard?.(itemNo)
}

type SectionProps = {
  /** 這一章的內容 */
  section: SpecSection
  /** 第幾章，從 0 起算 */
  index: number
  /** 放在這一章右半、跟著這一章捲的內容（這一章自己的示意畫面） */
  aside?: ReactNode
}

/** 規格的一章：卡頭 → 每個小節一塊面板，既有規則預設收著；有右半時兩欄並排 */
const Section = memo(({ section, index, aside }: SectionProps) => {
  /** 每個小節一塊面板 */
  const panels = section.items.map((item) => {
    const Panel = item.isLegacy ? "details" : "article"
    const Head = item.isLegacy ? "summary" : "div"

    return (
      <Panel
        key={`${item.no}-${item.title}`}
        className={clsx(
          "specSection-panel",
          item.isLegacy && "specSection-panel--legacy",
        )}
        data-item={item.isLegacy && !item.keepNo ? undefined : item.no}
      >
        {/* 小節名稱 */}
        <Head className="specSection-itemHead">
          {!item.isLegacy && (
            <span className="specSection-itemNo">{item.no}</span>
          )}
          {item.isLegacy && item.keepNo && (
            <span className="specSection-itemOldNo">{item.no}</span>
          )}
          <h3 className="specSection-itemTitle">{item.title}</h3>
          {(!item.isLegacy || item.keepNo) && <CopyLink no={item.no} />}
          {item.isLegacy && (
            <span className="specSection-itemSub">
              第一期已上線，本期不變動
            </span>
          )}
          {item.badge && (
            <span className="specSection-badge">{item.badge}</span>
          )}
        </Head>

        <div className="specSection-body">
          <ItemScope no={item.no}>
            {item.isBoard ? (
              <BoardSlot />
            ) : (
              <>
                {item.blocks.map((block, index) => (
                  <Block key={index} block={block} />
                ))}
                {/* 別章指回這一節的事：有才顯示 */}
                <Backlinks />
              </>
            )}
          </ItemScope>
        </div>
      </Panel>
    )
  })

  return (
    <section
      className={styles.specSection}
      data-no={section.no}
      data-hue={index % SPEC_CHAPTER_HUE_COUNT}
      data-tone={section.tone}
    >
      {/* 卡頭：編號 → 名稱 & 小字 */}
      <header className="specSection-head">
        <span className="specSection-no">{section.no}</span>
        <div className="specSection-headText">
          <h2 className="specSection-title">{section.title}</h2>
          <span className="specSection-change">{section.change}</span>
        </div>
        {section.hint && (
          <span className="specSection-hint">{section.hint}</span>
        )}
      </header>
      {/* 章節摘要：有寫才顯示 */}
      {section.summary && (
        <p className="specSection-summary">
          <Rich text={section.summary} />
        </p>
      )}

      {/* 小節：有右半時左邊小節、右邊這一章的畫面 */}
      {aside ? (
        <div className="specSection-cols">
          <div className="specSection-colMain">{panels}</div>
          <aside className="specSection-aside">{aside}</aside>
        </div>
      ) : (
        panels
      )}
    </section>
  )
})

export default Section
