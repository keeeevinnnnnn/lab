import { SpecContext, useSpec } from "../../context"
import type { SpecItem, SpecJumpFrom, SpecPickFrom } from "../../types"
import Backlinks from "../Backlinks"
import Block from "../Block"
import Rich from "../Rich"
import styles from "./index.module.scss"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { memo, useMemo, type ReactNode } from "react"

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
  /** 章節摘要，沒寫就不顯示 */
  summary?: string
  /** 正在看的小節，後面可以跟著收起來的舊規則 */
  items: SpecItem[]
}

/** 規格內容：章節摘要 → 每個小節一塊面板，舊規則預設收著 */
const Section = memo(({ summary, items }: SectionProps) => (
  <section className={styles.specSection}>
    {/* 章節摘要：有寫才顯示 */}
    {summary && (
      <div className="specSection-summary">
        <Rich text={summary} />
      </div>
    )}

    {items.map((item) => {
      const Panel = item.isLegacy ? "details" : "article"

      return (
        <Panel
          key={`${item.no}-${item.title}`}
          className={clsx(
            "specSection-panel",
            item.isLegacy && "specSection-panel--legacy",
          )}
          data-item={item.isLegacy && !item.keepNo ? undefined : item.no}
        >
          {/* 名稱：舊規則才顯示，正在看的那一節寫在頂列 */}
          {item.isLegacy && (
            <summary className="specSection-itemHead">
              {item.keepNo && (
                <span className="specSection-itemOldNo">{item.no}</span>
              )}
              <h3 className="specSection-itemTitle">{item.title}</h3>
              <span className="specSection-itemSub">
                第一期已上線，本期不變動
              </span>
            </summary>
          )}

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
    })}
  </section>
))

Section.displayName = "Section"

export default Section
