import { buildSpecPanelEnter } from "../../animations"
import {
  getSpecRowNo,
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
import Choice from "../Choice"
import Compare from "../Compare"
import History from "../History"
import Journey from "../Journey"
import Play from "../Play"
import Rich from "../Rich"
import Steps from "../Steps"
import Switches from "../Switches"
import styles from "./index.module.scss"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { motion } from "framer-motion"
import { memo, useMemo, type ReactNode } from "react"

type SceneRowProps = {
  /** 這一列對應的畫面，沒有就不能點 */
  scene?: string
  /** 這一列的小節編號，給參照跳過來用 */
  no?: string
  children: ReactNode
}

/** 規則表的一列：帶畫面的可以點，最右邊多一顆看畫面的小鈕 */
const SceneRow = ({ scene, no, children }: SceneRowProps) => {
  /** 右側畫面目前的情境 & 換畫面 */
  const { sceneKey, onPick } = useSpec()

  /** 點這一列 → 畫面換成它的情境 */
  const handleClick = useMemoizedFn(() => {
    if (scene) onPick(scene)
  })

  return (
    <tr
      data-item={no}
      className={clsx(
        scene && "specSection-row--link",
        scene && scene === sceneKey && "specSection-row--active",
      )}
      onClick={scene ? handleClick : undefined}
    >
      {children}
      <td>{scene && <Play active={scene === sceneKey} />}</td>
    </tr>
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
        {text}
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
        <p className="specSection-text">例：{block.example}</p>
        {block.foot && <p className="specSection-text">{block.foot}</p>}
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
            <SceneRow
              key={row.cells.join()}
              scene={row.scene}
              no={getSpecRowNo(row.cells[0] ?? "")}
            >
              {row.cells.map((cell, i) => (
                <td
                  key={i}
                  className={clsx(
                    row.isSuggested && i === 0 && "specSection-cell--suggest",
                  )}
                >
                  <Rich text={cell} />
                  {row.isSuggested && i === 0 && (
                    <span className="specSection-suggest">參考做法</span>
                  )}
                  {row.note && i === row.cells.length - 1 && (
                    <History note={row.note} />
                  )}
                </td>
              ))}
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
  const { onPick, onJump } = spec

  /** 換畫面，出處是這個小節 */
  const handlePick = useMemoizedFn((scene: string, from?: SpecPickFrom) =>
    onPick(scene, { ...from, no }),
  )

  /** 跳到別的小節，原本在讀的是這個小節 */
  const handleJump = useMemoizedFn((target: string, from?: SpecJumpFrom) =>
    onJump(target, { ...from, no }),
  )

  const value = useMemo(
    () => ({ ...spec, onPick: handlePick, onJump: handleJump }),
    [spec, handlePick, handleJump],
  )

  return <SpecContext.Provider value={value}>{children}</SpecContext.Provider>
}

type SectionProps = {
  /** 這一章的內容 */
  section: SpecSection
  /** 第幾章，從 0 起算 */
  index: number
}

/** 規格的一章：卡頭 → 每個小節一塊面板，既有規則預設收著 */
const Section = memo(({ section, index }: SectionProps) => (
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
    </header>
    <p className="specSection-summary">
      <Rich text={section.summary} />
    </p>

    {section.items.map((item, index) => {
      const Panel = item.isLegacy ? motion.details : motion.article
      const Head = item.isLegacy ? "summary" : "div"

      return (
        <Panel
          key={`${item.no}-${item.title}`}
          className={clsx(
            "specSection-panel",
            item.isLegacy && "specSection-panel--legacy",
          )}
          data-item={item.isLegacy ? undefined : item.no}
          {...buildSpecPanelEnter(index)}
        >
          {/* 小節名稱 */}
          <Head className="specSection-itemHead">
            {!item.isLegacy && (
              <span className="specSection-itemNo">{item.no}</span>
            )}
            <h3 className="specSection-itemTitle">{item.title}</h3>
            {item.isLegacy && (
              <span className="specSection-itemSub">
                第一期已上線，本期不變動
              </span>
            )}
          </Head>

          <div className="specSection-body">
            <ItemScope no={item.no}>
              {item.blocks.map((block, index) => (
                <Block key={index} block={block} />
              ))}
            </ItemScope>
          </div>
        </Panel>
      )
    })}
  </section>
))

export default Section
