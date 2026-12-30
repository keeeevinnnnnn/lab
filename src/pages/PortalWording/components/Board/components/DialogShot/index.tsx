import type { PortalDialogRow, PortalDialogShot } from "../../../../shotTypes"
import Icon from "../../../Icon"
import Cell from "../Cell"
import styles from "./index.module.scss"
import clsx from "clsx"
import { memo } from "react"

type RowProps = {
  row: PortalDialogRow
}

/** 彈窗裡的一列 */
const Row = memo(({ row }: RowProps) => {
  switch (row.type) {
    case "account":
      return (
        <div className="dialogShot-account">
          <Cell cell={row.name} />: <b>{row.value}</b>
        </div>
      )
    case "input":
      return (
        <div className="dialogShot-input">
          <Icon name="coin" className="dialogShot-icon" />
          <b>
            <Cell cell={row.name} />
          </b>
          <span className="dialogShot-hint">
            <Cell cell={row.hint} />
          </span>
        </div>
      )
    case "sum":
      return (
        <div className="dialogShot-sum">
          <Cell cell={row.text} />
        </div>
      )
    case "radios":
      return (
        <div className="dialogShot-radios">
          {row.options.map((option, i) => (
            <div key={i} className="dialogShot-radio">
              <i className={clsx(!i && "is-checked")} />
              <div>
                {/* 選項 & 底下多一行的說明 */}
                <Cell cell={option} line={0} />
                <p>
                  <Cell cell={option} line={1} isStacked />
                </p>
              </div>
            </div>
          ))}
        </div>
      )
    case "amount":
      return (
        <div className="dialogShot-amount">
          <Cell cell={row.name} />: {row.value}
        </div>
      )
    case "text":
      return (
        <div className="dialogShot-text">
          <Cell cell={row.text} />
        </div>
      )
  }
})

Row.displayName = "Row"

type DialogShotProps = {
  shot: PortalDialogShot
}

/** 彈窗：標題 → 每一列 → 兩顆鈕 */
const DialogShot = memo(({ shot }: DialogShotProps) => (
  <div className={styles.dialogShot}>
    <div
      className={clsx(
        "dialogShot-card",
        !shot.title && "dialogShot-card--center",
        shot.rows.some(({ type }) => type === "radios") &&
          "dialogShot-card--wide",
      )}
    >
      {shot.title ? (
        <div className="dialogShot-title">
          <Cell cell={shot.title} />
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
  </div>
))

DialogShot.displayName = "DialogShot"

export default DialogShot
