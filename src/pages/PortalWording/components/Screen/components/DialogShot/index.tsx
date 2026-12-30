import { getPortalCellLines } from "../../../../constants"
import type { PortalDialogRow, PortalDialogShot } from "../../../../shotTypes"
import { useShot } from "../../shotContext"
import Icon from "../Icon"
import Word from "../Word"
import styles from "./index.module.scss"
import clsx from "clsx"
import { memo } from "react"

type RowProps = {
  row: PortalDialogRow
}

/** 彈窗裡的一列 */
const Row = memo(({ row }: RowProps) => {
  const { words, isAfter } = useShot()

  /** 餘額那一行：冒號後面的數字另一個顏色 */
  const renderSum = (text: string) => {
    const [name, value] = text.split(": ")
    return (
      <>
        {name}: <b>{value}</b>
      </>
    )
  }

  switch (row.type) {
    case "account":
      return (
        <div className="dialogShot-account">
          <Word cell={row.name} isBare />: <b>{row.value}</b>
        </div>
      )
    case "input":
      return (
        <div className="dialogShot-input">
          <Icon name="coin" />
          <b>
            <Word cell={row.name} />
          </b>
          <span className="dialogShot-hint">
            <Word cell={row.hint} />
          </span>
        </div>
      )
    case "sum":
      return (
        <div
          className={clsx(
            "dialogShot-sum",
            typeof row.text === "number" && isAfter && "dialogShot-sum--gray",
          )}
        >
          <Word cell={row.text} render={renderSum} />
        </div>
      )
    case "radios": {
      /** 選項底下多一行說明的排成直的 */
      const isTall = row.options.some(
        (option) => getPortalCellLines(option, words, isAfter).length > 1,
      )
      return (
        <div
          className={clsx(
            "dialogShot-radios",
            isTall && "dialogShot-radios--tall",
          )}
        >
          {row.options.map((option, i) => (
            <div key={i} className="dialogShot-radio">
              <i className={clsx(!i && "is-checked")} />
              <div>
                <Word cell={option} line={0} />
                {isTall && (
                  <p>
                    <Word cell={option} line={1} />
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )
    }
    case "amount":
      return (
        <div className="dialogShot-amount">
          <Word cell={row.name} isBare />: {row.value}
        </div>
      )
    case "text":
      return (
        <div className="dialogShot-text">
          <Word cell={row.text} />
        </div>
      )
    case "tip":
      return (
        <div className="dialogShot-tip">
          <Word cell={row.text} />
        </div>
      )
  }
})

type DialogShotProps = {
  shot: PortalDialogShot
}

/** 彈窗：標題 → 每一列 → 兩顆鈕 */
const DialogShot = memo(({ shot }: DialogShotProps) => {
  const { isAfter } = useShot()

  return (
    <div className={styles.dialogShot}>
      {/* 線上沒有這個彈窗 */}
      {shot.missing && !isAfter ? (
        <div className="dialogShot-missing" data-focus>
          {shot.missing}
        </div>
      ) : (
        <div
          className={clsx(
            "dialogShot-card",
            !shot.title && "dialogShot-card--small",
          )}
        >
          {shot.title ? (
            <div className="dialogShot-title">
              <Word cell={shot.title} />
              <Icon name="close" className="dialogShot-close" />
            </div>
          ) : (
            <div className="dialogShot-info">i</div>
          )}

          {shot.rows.map((row, i) => (
            <Row key={i} row={row} />
          ))}

          <div className="dialogShot-buttons">
            <span>Cancel</span>
            <span className="dialogShot-confirm">Confirm</span>
          </div>
        </div>
      )}
    </div>
  )
})

export default DialogShot
