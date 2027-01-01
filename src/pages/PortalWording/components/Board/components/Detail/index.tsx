import {
  getPortalAskName,
  PORTAL_CONTENTS_LABEL,
  PORTAL_MORES_LABEL,
  PORTAL_UNSEEN_LABEL,
} from "../../../../constants"
import { getPortalPlaceGlyph } from "../../../../detailGlyphs"
import type {
  PortalBoardAsk,
  PortalDetail,
  PortalDetailWord,
} from "../../../../types"
import Row from "./components/Row"
import State from "./components/State"
import Word from "./components/Word"
import styles from "./index.module.scss"
import PeekLink from "@/components/SpecPage/components/PeekLink"
import Rich from "@/components/SpecPage/components/Rich"
import { toSpecTarget } from "@/components/SpecPage/constants"
import { memo } from "react"

type WordsProps = {
  words: PortalDetailWord[]
  asks: PortalBoardAsk[]
}

/** 同一個地方的幾個字 */
const Words = memo(({ words, asks }: WordsProps) => (
  <div className="detail-words">
    {words.map((item) => (
      <Word key={`${item.now} ${item.after}`} item={item} asks={asks} />
    ))}
  </div>
))

Words.displayName = "Words"

type DetailProps = {
  detail: PortalDetail
  /** 這一節等回覆的題目 */
  asks: PortalBoardAsk[]
}

/** 接在要改的字下面，只放圖上看不到的：動手前先看 → 要改什麼 → 補充 → 去哪裡改 */
const Detail = memo(({ detail, asks }: DetailProps) => {
  const { stops, mores, crumb, places, phones } = detail
  const { unseen, contents, orders, files } = detail

  return (
    <div className={styles.detail}>
      {/* 動手前先看：要先等誰 & 還要問誰，有才顯示 */}
      {stops.length + asks.length > 0 && (
        <Row
          glyph="stop"
          label="動手前先看"
          tone={stops.length ? "stop" : "ask"}
        >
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
            {asks.map(({ link, brief }) => (
              <div key={`${link.no} ${link.row}`}>
                <div className="detail-who">
                  <strong>{brief.name ?? brief.words?.join("、")}</strong>
                  <State label={brief.who} isAsk />
                </div>
                {brief.text}{" "}
                <PeekLink target={toSpecTarget(link.no, link.row)}>
                  {getPortalAskName(link)}
                </PeekLink>
              </div>
            ))}
          </div>
        </Row>
      )}

      {/* 不只換字：有才顯示 */}
      {mores.length > 0 && (
        <Row glyph="more" label={PORTAL_MORES_LABEL}>
          {mores.map(({ word, text }) => (
            <div key={word?.word.id ?? text} className="detail-more">
              {word && <Word item={word} asks={asks} />}
              <span>
                <Rich text={text} />
              </span>
            </div>
          ))}
        </Row>
      )}

      {/* 麵包屑：圖是表單或彈窗才顯示 */}
      {crumb && (
        <Row glyph="where" label="麵包屑">
          <Words words={[crumb]} asks={asks} />
        </Row>
      )}

      {/* 圖上看不到的字，一個地方一列 */}
      {places.map(({ place, words }) => (
        <Row key={place} glyph={getPortalPlaceGlyph(place)} label={place}>
          <Words words={words} asks={asks} />
        </Row>
      ))}

      {/* 手機版不一樣的字，一個地方一行：有才顯示 */}
      {phones.length > 0 && (
        <Row glyph="phone" label="手機版">
          {phones.map(({ place, words }) => (
            <div key={place} className="detail-line">
              <span>{place}</span>
              <Words words={words} asks={asks} />
            </div>
          ))}
        </Row>
      )}

      {/* 圖上沒畫：有寫才顯示 */}
      {unseen.length > 0 && (
        <Row glyph="hidden" label={PORTAL_UNSEEN_LABEL}>
          {unseen.map((text) => (
            <div key={text}>
              <Rich text={text} />
            </div>
          ))}
        </Row>
      )}

      {/* 裝的是什麼：有寫才顯示 */}
      {contents.length > 0 && (
        <Row glyph="info" label={PORTAL_CONTENTS_LABEL}>
          {contents.map((text) => (
            <div key={text}>
              <Rich text={text} />
            </div>
          ))}
        </Row>
      )}

      {/* 改的順序：有要最後才改的才顯示 */}
      {orders.length > 0 && (
        <Row glyph="order" label="改的順序">
          {orders.map(({ now, after, places: others }) => (
            <div key={`${now} ${after}`}>
              <strong className="detail-order">
                {now} → {after}
              </strong>
              這一筆最後才改。{others.join("、")}
              用的是同一筆，先把那邊換好
            </div>
          ))}
        </Row>
      )}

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
