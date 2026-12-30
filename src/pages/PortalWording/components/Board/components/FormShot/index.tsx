import type { PortalFormPart, PortalFormShot } from "../../../../shotTypes"
import Cell from "../Cell"
import styles from "./index.module.scss"
import Rich from "@/components/SpecPage/components/Rich"
import clsx from "clsx"
import { memo } from "react"

type PartProps = {
  part: PortalFormPart
}

/** 右邊那一格裡的一樣東西 */
const Part = memo(({ part }: PartProps) => {
  switch (part.type) {
    case "text":
      return (
        <span className={clsx(part.tone && `formShot-text--${part.tone}`)}>
          <Cell cell={part.text} />
        </span>
      )
    case "radio":
      return (
        <span className="formShot-radio">
          <i className={clsx(part.isOn && "is-checked")} />
          <Cell cell={part.name} />
        </span>
      )
    case "hint":
      return (
        <span className="formShot-hint">
          <Cell cell={part.text} />
        </span>
      )
    case "button":
      return (
        <span className="formShot-button">
          <Cell cell={part.name} />
        </span>
      )
    case "sum":
      return (
        <span className="formShot-sum">
          <Cell cell={part.name} />:
          <em className="formShot-text--red">{part.value}</em>
        </span>
      )
  }
})

Part.displayName = "Part"

type FormShotProps = {
  shot: PortalFormShot
}

/** 框線表單：左邊欄名，右邊值 */
const FormShot = memo(({ shot }: FormShotProps) => (
  <div className={styles.formShot}>
    {shot.title && (
      <div className="formShot-title">
        <Cell cell={shot.title} />
      </div>
    )}
    <div className="formShot-table">
      {shot.rows.map((row, i) =>
        "see" in row ? (
          <div key={i} className="formShot-row formShot-see">
            <Rich text={row.see} />
          </div>
        ) : (
          <div key={i} className="formShot-row">
            <div className="formShot-name">
              {row.isRequired && <em className="formShot-text--red">*</em>}
              <Cell cell={row.name} />
            </div>
            <div className="formShot-value">
              {row.parts.map((part, k) => (
                <Part key={k} part={part} />
              ))}
            </div>
          </div>
        ),
      )}
    </div>
  </div>
))

FormShot.displayName = "FormShot"

export default FormShot
