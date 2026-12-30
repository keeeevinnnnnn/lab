import { PORTAL_MIXED_COLUMNS, PORTAL_MIXED_CRUMB } from "../../../../constants"
import styles from "./index.module.scss"
import clsx from "clsx"
import { memo } from "react"

type MixedShotProps = {
  /** 切到菲律賓語之後的那一張，不然就是英文 */
  isFilipino: boolean
}

/** 投注站兌換記錄的一頁：麵包屑 → 表格 → 分頁，有譯文的字才跟著語言換 */
const MixedShot = memo(({ isFilipino }: MixedShotProps) => {
  /** 這一張顯示的字 */
  const shown = isFilipino ? "after" : "now"
  /** 另一張的字，只佔位置 */
  const hidden = isFilipino ? "now" : "after"

  return (
    <div className={styles.mixedShot}>
      <div
        className={clsx(
          "mixedShot-page",
          isFilipino && "mixedShot-page--filipino",
        )}
      >
        {/* 麵包屑 */}
        <div className="mixedShot-crumb">
          <span className="mixedShot-word">{PORTAL_MIXED_CRUMB[shown]}</span>
        </div>

        <div className="mixedShot-main">
          <div className="mixedShot-scroll" data-scroll>
            <table>
              <thead>
                <tr>
                  {PORTAL_MIXED_COLUMNS.map(({ name }, i) =>
                    typeof name === "string" ? (
                      <th key={i} className="mixedShot-raw">
                        {name}
                      </th>
                    ) : (
                      <th key={i} className="mixedShot-changed">
                        {/* 兩種語言疊在同一格，兩張表的欄寬才會一樣 */}
                        <div>
                          <span className="mixedShot-word">{name[shown]}</span>
                          <span className="mixedShot-ghost" aria-hidden>
                            {name[hidden]}
                          </span>
                        </div>
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {PORTAL_MIXED_COLUMNS[0]?.values.map((_, row) => (
                  <tr key={row}>
                    {PORTAL_MIXED_COLUMNS.map(({ name, values }, i) => (
                      <td
                        key={i}
                        className={clsx(
                          typeof name !== "string" && "mixedShot-changed",
                        )}
                      >
                        {values[row]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 分頁 */}
          <div className="mixedShot-pager">
            Total 2 <i>‹</i>
            <b>1</b>
            <i>›</i>
          </div>
        </div>
      </div>
    </div>
  )
})

MixedShot.displayName = "MixedShot"

export default MixedShot
