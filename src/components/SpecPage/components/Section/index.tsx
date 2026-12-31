import { SPEC_CHAPTER_HUE_COUNT } from "../../constants"
import { SpecContext, useSpec } from "../../context"
import type { SpecJumpFrom, SpecPickFrom, SpecSection } from "../../types"
import Backlinks from "../Backlinks"
import Block from "../Block"
import CopyLink from "../CopyLink"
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
        <div className="specSection-summary">
          <Rich text={section.summary} />
        </div>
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
