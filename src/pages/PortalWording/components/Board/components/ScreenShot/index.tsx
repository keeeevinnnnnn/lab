import { getPortalCellWord } from "../../../../board"
import type {
  PortalScreenFilter,
  PortalScreenShot,
} from "../../../../shotTypes"
import Icon from "../../../Icon"
import { useBoard } from "../../boardContext"
import Cell from "../Cell"
import Table from "../Table"
import Word from "../Word"
import styles from "./index.module.scss"
import clsx from "clsx"
import { memo } from "react"

type FilterProps = {
  filter: PortalScreenFilter
  /** 第幾格，上下兩張對同一格換行用 */
  index: number
}

/** 篩選列的一格：快捷鈕、日期、勾選框、按鈕、輸入框 */
const Filter = memo(({ filter, index }: FilterProps) => {
  /** 這張大圖的字 & 展開哪一個 */
  const { lines, openId, isDone } = useBoard()

  if ("quicks" in filter)
    return filter.quicks.map((name, i) => (
      <span
        key={i}
        data-filter={`${index} ${i}`}
        className={clsx("screenShot-quick", !i && !filter.isNoneOn && "is-on")}
      >
        <Cell cell={name} />
      </span>
    ))
  if ("dates" in filter)
    return (
      <span className="screenShot-dates" data-filter={index}>
        {filter.dates.map((date, i) => (
          <i key={i}>{date}</i>
        ))}
      </span>
    )
  if ("check" in filter)
    return (
      <span className="screenShot-check" data-filter={index}>
        <Cell cell={filter.check} />
      </span>
    )
  if ("button" in filter)
    return (
      <span className="screenShot-button" data-filter={index}>
        <Cell cell={filter.button} />
      </span>
    )

  const { icon, name, isSelect } = filter
  /** 提示文字，沒寫就是跟名稱同一個字 */
  const hint = filter.hint ?? name
  /** 名稱或提示文字拿掉的，整格一起拿掉 */
  const word = [name, hint]
    .map((cell) => getPortalCellWord(cell, lines))
    .find((item) => item?.after === "")

  if (word) {
    if (isDone) return null
    return (
      <span
        data-filter={index}
        data-row={word.row}
        className={clsx(
          "screenShot-filter board-pair",
          openId === word.id && "board-pair--open",
        )}
      >
        <Icon name={icon} className="screenShot-filterIcon" />
        {[name, hint].map((cell, i) => (
          <s key={i} className="board-old">
            {typeof cell === "string" ? cell : word.now}
          </s>
        ))}
        <Word word={word} />
      </span>
    )
  }

  return (
    <span className="screenShot-filter" data-filter={index}>
      <Icon name={icon} className="screenShot-filterIcon" />
      <b>
        <Cell cell={name} />
      </b>
      <Cell cell={hint} />
      {isSelect && <Icon name="down" className="screenShot-filterDown" />}
    </span>
  )
})

Filter.displayName = "Filter"

type ScreenShotProps = {
  shot: PortalScreenShot
}

/** 照後台畫的一頁：麵包屑 → 返回鈕 → 篩選列 → 頁籤 → 總計 → 表格 */
const ScreenShot = memo(({ shot }: ScreenShotProps) => {
  const { filters, hasBack, tabs, totals, columns, hasTotal } = shot

  /** 畫在圖裡的麵包屑 */
  const { crumb } = useBoard()

  return (
    <div className={styles.screenShot}>
      {/* 麵包屑 */}
      {crumb && (
        <div className="screenShot-crumb">
          <Cell cell={crumb} />
        </div>
      )}

      {/* 返回鈕 */}
      {hasBack && (
        <div className="screenShot-back">
          <Icon name="down" className="screenShot-backIcon" />
          Back
        </div>
      )}

      {/* 篩選列 */}
      {filters && (
        <div className="screenShot-filters">
          {filters.map((filter, i) => (
            <Filter key={i} filter={filter} index={i} />
          ))}
        </div>
      )}

      {/* 頁籤 */}
      {tabs && (
        <div className="screenShot-tabs">
          {tabs.map(({ name, isOn }, i) => (
            <span key={i} className={clsx(isOn && "is-on")}>
              <Cell cell={name} />
            </span>
          ))}
        </div>
      )}

      {/* 表格上方的總計 */}
      {totals && (
        <div className="screenShot-totals">
          {totals.map((total, i) =>
            "button" in total ? (
              <span key={i} className="screenShot-button">
                <Cell cell={total.button} />
              </span>
            ) : (
              <span key={i}>
                <Cell cell={total.name} />: <b>{total.value}</b>
              </span>
            ),
          )}
        </div>
      )}

      {columns && <Table columns={columns} hasTotal={hasTotal} />}
    </div>
  )
})

ScreenShot.displayName = "ScreenShot"

export default ScreenShot
