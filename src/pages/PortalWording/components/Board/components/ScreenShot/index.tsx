import type {
  PortalScreenFilter,
  PortalScreenShot,
} from "../../../../shotTypes"
import Icon from "../../../Icon"
import { useBoard } from "../../boardContext"
import Cell from "../Cell"
import Table from "../Table"
import styles from "./index.module.scss"
import clsx from "clsx"
import { memo } from "react"

type FilterProps = {
  filter: PortalScreenFilter
}

/** 篩選列的一格：快捷鈕、日期、勾選框、按鈕、輸入框 */
const Filter = memo(({ filter }: FilterProps) => {
  if ("quicks" in filter)
    return filter.quicks.map((name, i) => (
      <span
        key={i}
        className={clsx("screenShot-quick", !i && !filter.isNoneOn && "is-on")}
      >
        <Cell cell={name} />
      </span>
    ))
  if ("dates" in filter)
    return (
      <span className="screenShot-dates">
        {filter.dates.map((date, i) => (
          <i key={i}>{date}</i>
        ))}
      </span>
    )
  if ("check" in filter)
    return (
      <span className="screenShot-check">
        <Cell cell={filter.check} />
      </span>
    )
  if ("button" in filter)
    return (
      <span className="screenShot-button">
        <Cell cell={filter.button} />
      </span>
    )

  const { icon, name, hint, isSelect } = filter
  return (
    <span className="screenShot-filter">
      <Icon name={icon} className="screenShot-filterIcon" />
      <b>
        <Cell cell={name} />
      </b>
      {hint && <Cell cell={hint} />}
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
            <Filter key={i} filter={filter} />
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
