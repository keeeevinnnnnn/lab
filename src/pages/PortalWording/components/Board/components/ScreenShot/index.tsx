import { getPortalCellKey } from "../../../../constants"
import type { PortalScreenLine, PortalScreenShot } from "../../../../shotTypes"
import Icon from "../../../Icon"
import { useBoard } from "../../boardContext"
import Cell from "../Cell"
import styles from "./index.module.scss"
import Rich from "@/components/SpecPage/components/Rich"
import clsx from "clsx"
import { memo } from "react"

type LineProps = {
  line: PortalScreenLine | string
}

/** 格子裡的一行：字，或舊字 → 新字 */
const Line = memo(({ line }: LineProps) => {
  const { text, look }: PortalScreenLine =
    typeof line === "string" ? { text: line } : line
  /** 這行字在後台的樣子 */
  const lookClass = look && `screenShot-look screenShot-look--${look}`

  return (
    <div className="screenShot-line">
      {typeof text === "string" ? (
        <span className={lookClass}>{text}</span>
      ) : (
        <Cell
          cell={text}
          isStacked={look !== "link"}
          oldClassName={lookClass}
        />
      )}
    </div>
  )
})

Line.displayName = "Line"

type ScreenShotProps = {
  shot: PortalScreenShot
}

/** 照後台畫的一頁：麵包屑 → 返回鈕 → 篩選列 → 新舊欄名寫在同一格的表 */
const ScreenShot = memo(({ shot }: ScreenShotProps) => {
  const { filters, hasBack, columns } = shot

  /** 這張大圖的字 & 展開哪一個 */
  const { crumb, lines, openId } = useBoard()

  /** 每一欄：欄名、示意資料、名稱要不要改、點開的是不是這一欄 */
  const cols = columns.map(({ name, values }) => {
    const items =
      typeof name === "string" ? [] : (lines.get(getPortalCellKey(name)) ?? [])
    const word = items.find((item) => typeof item !== "string")
    return {
      name,
      values,
      isNew: !!word && word.now !== word.after,
      isOpen: !!word && openId === word.id,
    }
  })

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
          {filters.map(({ icon, name, hint, isSelect }) => (
            <span key={name} className="screenShot-filter">
              <Icon name={icon} className="screenShot-filterIcon" />
              <b>{name}</b>
              <Cell cell={hint} />
              {isSelect && (
                <Icon name="down" className="screenShot-filterDown" />
              )}
            </span>
          ))}
          <span className="screenShot-button">Search</span>
        </div>
      )}

      <div className="screenShot-scroll">
        <table>
          {/* 欄名：舊的 → 新的，沒改的只寫一次 */}
          <thead>
            <tr>
              {cols.map(({ name, isNew, isOpen }, i) => (
                <th
                  key={i}
                  className={clsx(
                    isNew && "screenShot-cell--new",
                    isOpen && "screenShot-cell--open",
                  )}
                >
                  {typeof name === "string" ? (
                    <Rich text={name} isSlashBreak />
                  ) : (
                    <Cell cell={name} isStacked />
                  )}
                </th>
              ))}
            </tr>
          </thead>

          {/* 示意資料 */}
          <tbody>
            {columns[0]?.values.map((_, at) => (
              <tr key={at}>
                {cols.map(({ values, isOpen }, i) => (
                  <td
                    key={i}
                    className={clsx(isOpen && "screenShot-cell--tint")}
                  >
                    {[values[at] ?? ""].flat().map((line, k) => (
                      <Line key={k} line={line} />
                    ))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
})

ScreenShot.displayName = "ScreenShot"

export default ScreenShot
