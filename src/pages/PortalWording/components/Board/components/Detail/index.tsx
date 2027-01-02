import {
  PORTAL_CONTENTS_LABEL,
  PORTAL_MORES_LABEL,
  PORTAL_SAMES_LABEL,
  PORTAL_UNSEEN_LABEL,
} from "../../../../constants"
import {
  getPortalPlaceGlyph,
  type PortalDetailGlyph,
} from "../../../../detailGlyphs"
import type { PortalDetail } from "../../../../types"
import Row from "./components/Row"
import State from "./components/State"
import Word from "./components/Word"
import styles from "./index.module.scss"
import PeekLink from "@/components/SpecPage/components/PeekLink"
import Rich from "@/components/SpecPage/components/Rich"
import { memo } from "react"

type NotesProps = {
  glyph: PortalDetailGlyph
  /** 在講什麼 */
  label: string
  items: string[]
}

/** 只有文字的一列，一句一行：有寫才顯示 */
const Notes = memo(({ glyph, label, items }: NotesProps) => {
  if (!items.length) return null

  return (
    <Row glyph={glyph} label={label}>
      {items.map((text) => (
        <div key={text}>
          <Rich text={text} />
        </div>
      ))}
    </Row>
  )
})

Notes.displayName = "Notes"

type DetailProps = {
  detail: PortalDetail
}

/** 接在要改的字下面，只放圖上看不到的：動手前先看 → 要改什麼 → 補充 → 去哪裡改 */
const Detail = memo(({ detail }: DetailProps) => {
  const { stops, mores, places, unseen, sames, contents, files } = detail

  return (
    <div className={styles.detail}>
      {/* 動手前先看：要先等誰，有才顯示 */}
      {stops.length > 0 && (
        <Row glyph="stop" label="動手前先看" tone="stop">
          <div className="detail-stops">
            {stops.map(({ label, text, words }) => (
              <div key={text}>
                <div className="detail-who">
                  {words.length > 0 && <strong>{words.join("、")}</strong>}
                  <State label={label} />
                </div>
                <Rich text={text} />
              </div>
            ))}
          </div>
        </Row>
      )}

      <Notes glyph="more" label={PORTAL_MORES_LABEL} items={mores} />

      {/* 圖上看不到的字，一個地方一列 */}
      {places.map(({ place, words }) => (
        <Row key={place} glyph={getPortalPlaceGlyph(place)} label={place}>
          <div className="detail-words">
            {words.map((item) => (
              <Word key={`${item.now} ${item.after}`} item={item} />
            ))}
          </div>
        </Row>
      ))}

      <Notes glyph="hidden" label={PORTAL_UNSEEN_LABEL} items={unseen} />
      <Notes glyph="info" label={PORTAL_SAMES_LABEL} items={sames} />
      <Notes glyph="info" label={PORTAL_CONTENTS_LABEL} items={contents} />

      {/* 去哪裡改：怎麼改 → 幾筆 → 改字清單的哪幾節 */}
      {files.length > 0 && (
        <Row glyph="where" label="去哪裡改" tone="where">
          <div className="detail-files">
            {files.map(({ way, count, targets }) => (
              <span key={way.name}>
                {way.name} <b>{count} 筆</b>
                {targets.map((target) => (
                  <PeekLink key={target.no} target={target}>
                    {target.no}
                  </PeekLink>
                ))}
              </span>
            ))}
          </div>
        </Row>
      )}
    </div>
  )
})

Detail.displayName = "Detail"

export default Detail
