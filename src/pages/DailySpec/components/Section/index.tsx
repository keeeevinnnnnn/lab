import {
  DAILY_SPEC_SAMPLE,
  DAILY_SPEC_VAR_PATTERN,
  getDailySpecRowNo,
} from "../../constants"
import type {
  DailySpecBlock,
  DailySpecSceneKey,
  DailySpecSection,
} from "../../types"
import History from "../History"
import Rich from "../Rich"
import StatusRow from "../StatusRow"
import Steps from "../Steps"
import styles from "./index.module.scss"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { memo, type ReactNode } from "react"

type SceneRowProps = {
  /** 這一列對應的畫面，沒有就不能點 */
  scene?: DailySpecSceneKey
  /** 右側畫面目前的情境，手動操作過就是 null */
  sceneKey: DailySpecSceneKey | null
  /** 點了帶畫面的規則 */
  onPick: (value: DailySpecSceneKey) => void
  /** 這一列的小節編號，給參照跳過來用 */
  no?: string
  children: ReactNode
}

/** 規則表的一列：帶畫面的可以點，最右邊多一顆看畫面的小鈕 */
const SceneRow = ({ scene, sceneKey, onPick, no, children }: SceneRowProps) => {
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
      <td>
        {scene && (
          <span className="specSection-play">
            {scene === sceneKey ? "顯示中" : "▸ 畫面"}
          </span>
        )}
      </td>
    </tr>
  )
}

type BlockProps = {
  /** 規格內容的一塊 */
  block: DailySpecBlock
  /** 右側畫面目前的情境，手動操作過就是 null */
  sceneKey: DailySpecSceneKey | null
  /** 點了帶畫面的規則 */
  onPick: (value: DailySpecSceneKey) => void
  /** 點了這一頁有的小節 */
  onJump: (no: string) => void
}

/** 規格內容的一塊，照種類畫 */
const Block = ({ block, sceneKey, onPick, onJump }: BlockProps) => {
  if (block.type === "text")
    return (
      <p className="specSection-text">
        <Rich text={block.text} onJump={onJump} />
      </p>
    )

  if (block.type === "notes")
    return (
      <ul className="specSection-notes">
        {block.items.map((note) => (
          <li key={note} className="specSection-text">
            <Rich text={note} onJump={onJump} />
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
                <Rich text={text} onJump={onJump} />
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
              {line.split(DAILY_SPEC_VAR_PATTERN).map((part, i) =>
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
              <Rich text={item.text} onJump={onJump} />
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
          <div key={item.status} className="specSection-statusItem">
            <StatusRow row={{ ...DAILY_SPEC_SAMPLE, status: item.status }} />
            <div className="specSection-statusText">
              <span>{item.when}</span>
              <span className="specSection-statusLook">{item.look}</span>
            </div>
          </div>
        ))}
      </div>
    )

  if (block.type === "steps")
    return (
      <Steps
        items={block.items}
        sceneKey={sceneKey}
        onPick={onPick}
        onJump={onJump}
      />
    )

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
              <SceneRow
                key={row.label}
                scene={row.scene}
                sceneKey={sceneKey}
                onPick={onPick}
              >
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
              key={row.cells[0]}
              scene={row.scene}
              sceneKey={sceneKey}
              onPick={onPick}
              no={getDailySpecRowNo(row.cells[0] ?? "")}
            >
              {row.cells.map((cell, i) => (
                <td key={i}>
                  <Rich text={cell} onJump={onJump} />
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

type SectionProps = {
  /** 這一章的內容 */
  section: DailySpecSection
  /** 右側畫面目前的情境，手動操作過就是 null */
  sceneKey: DailySpecSceneKey | null
  /** 點了帶畫面的規則 */
  onPick: (value: DailySpecSceneKey) => void
  /** 點了這一頁有的小節 */
  onJump: (no: string) => void
}

/** 規格的一章：卡頭 → 每個小節一塊面板，既有規則預設收著 */
const Section = memo(({ section, sceneKey, onPick, onJump }: SectionProps) => (
  <section className={styles.specSection} data-no={section.no}>
    {/* 卡頭：編號 → 名稱 & 小字 */}
    <header className="specSection-head">
      <span className="specSection-no">{section.no}</span>
      <div className="specSection-headText">
        <h2 className="specSection-title">{section.title}</h2>
        <span className="specSection-change">{section.change}</span>
      </div>
    </header>
    <p className="specSection-summary">
      <Rich text={section.summary} onJump={onJump} />
    </p>

    {section.items.map((item) => {
      const Panel = item.isLegacy ? "details" : "article"
      const Head = item.isLegacy ? "summary" : "div"

      return (
        <Panel
          key={`${item.no}-${item.title}`}
          className={clsx(
            "specSection-panel",
            item.isLegacy && "specSection-panel--legacy",
          )}
          data-item={item.isLegacy ? undefined : item.no}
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
            {item.blocks.map((block, index) => (
              <Block
                key={index}
                block={block}
                sceneKey={sceneKey}
                onPick={onPick}
                onJump={onJump}
              />
            ))}
          </div>
        </Panel>
      )
    })}
  </section>
))

export default Section
