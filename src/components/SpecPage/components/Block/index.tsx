import {
  getSpecRowFullKey,
  getSpecRowGroups,
  getSpecRowKey,
  getSpecRowNo,
  getSpecStackAt,
  getSpecVersionClass,
  isSpecIndexCell,
  isSpecShortCell,
  SPEC_SMALL_MARK,
  SPEC_VAR_PATTERN,
} from "../../constants"
import { useSpec } from "../../context"
import type { SpecBlock } from "../../types"
import Choice from "../Choice"
import Compare from "../Compare"
import History from "../History"
import Journey from "../Journey"
import PeekHost from "../PeekHost"
import Plans from "../Plans"
import Play from "../Play"
import Rich from "../Rich"
import RowMark from "../RowMark"
import Steps from "../Steps"
import Switches from "../Switches"
import VersionHead from "../VersionHead"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { useId, type ReactNode } from "react"

type SceneRowProps = {
  /** 這一列對應的畫面，沒有就不能點 */
  scene?: string
  /** 這一列每一格的字，給參照跳過來用；總覽表不用 */
  cells?: string[]
  children: ReactNode
}

/** 規則表的一列：帶畫面的可以點，最右邊多一顆看畫面的小鈕 */
const SceneRow = ({ scene, cells, children }: SceneRowProps) => {
  /** 右側畫面目前的情境 & 換畫面 */
  const { isBook, isPeek, sceneKey, echoKey, sourceRow, onPick } = useSpec()
  /** 這一列自己的代號 */
  const rowId = useId()

  /** 右側這張畫面對得上這一列 */
  const isShown = !!scene && scene === (sceneKey ?? echoKey)
  /** 讀者點的就是這一列；同一節不是從表格點的（步驟、示意畫面上的鈕）就每一列都算 */
  const isActive =
    !!scene && scene === sceneKey && (!sourceRow || sourceRow === rowId)
  /** 給參照跳過來用的名字，原地打開的那一塊裡不用 */
  const mark = isPeek ? undefined : cells

  /** 點這一列 → 畫面換成它的情境 */
  const handleClick = useMemoizedFn(() => {
    if (scene) onPick(scene, { row: rowId })
  })

  return (
    <tr
      id={scene && rowId}
      data-item={mark && getSpecRowNo(mark[0] ?? "")}
      data-row={mark && getSpecRowKey(mark[0] ?? "")}
      data-row-full={mark && getSpecRowFullKey(mark)}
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

type BlockProps = {
  /** 規格內容的一塊 */
  block: SpecBlock
}

/** 規格內容的一塊，照種類畫。本文與原地打開的那一塊都用它 */
const Block = ({ block }: BlockProps) => {
  /** 狀態圖例的樣本 */
  const { samples, isPeek } = useSpec()

  if (block.type === "text") {
    const text = (
      <div className="specSection-text">
        <Rich text={block.text} />
      </div>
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
              <div className="specSection-stepText">
                <Rich text={text} />
              </div>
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
        <div className="specSection-text">
          <Rich text={`例：${block.example}`} />
        </div>
        {block.foot && (
          <div className="specSection-text">
            <Rich text={block.foot} />
          </div>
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
              <SceneRow key={row.label} scene={isPeek ? undefined : row.scene}>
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
          {/* 這幾列的參照在最後一列下面打開 */}
          {getSpecRowGroups(block.rows, versions?.isGrouped).map((rows) => (
            <PeekHost
              key={rows[0]?.cells.join()}
              span={block.head.length + (stackAt >= 0 ? 0 : 1)}
            >
              {rows.map((row, at) => {
                /** 新字還沒決定的一列，改版後那幾欄不上色 */
                const rowVersions = versions &&
                  row.isPending && { ...versions, isHold: true }

                return (
                  <SceneRow
                    key={row.cells.join()}
                    scene={isPeek ? undefined : row.scene}
                    cells={row.cells}
                  >
                    {row.cells.map((cell, i) => {
                      if (i === stackAt + 1 && stackAt >= 0) return null
                      // 第一格已經併進上面那一列
                      if (i === 0 && at > 0) return null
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
                          rowSpan={i === 0 ? rows.length : undefined}
                          className={clsx(
                            row.isSuggested &&
                              i === 0 &&
                              "specSection-cell--suggest",
                            isSpecShortCell(cell) && "specSection-cell--short",
                            i === 0 &&
                              isSpecIndexCell(cell) &&
                              "specSection-cell--index",
                            getSpecVersionClass(rowVersions || versions, i),
                          )}
                        >
                          <Rich text={cell} isSlashBreak={!!versions} />
                          {i === 0 && rows.length > 1 && (
                            <Rich
                              text={`${SPEC_SMALL_MARK}分成 ${rows.length} 種`}
                            />
                          )}
                          {i === (versions?.after ?? 0) && (
                            <RowMark
                              cells={row.cells}
                              isPending={row.isPending}
                            />
                          )}
                          {row.isSuggested && i === 0 && (
                            <span className="specSection-suggest">
                              參考做法
                            </span>
                          )}
                          {row.note && i === row.cells.length - 1 && (
                            <History note={row.note} />
                          )}
                        </td>
                      )
                    })}
                  </SceneRow>
                )
              })}
            </PeekHost>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default Block
