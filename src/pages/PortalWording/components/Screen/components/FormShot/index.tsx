import type { PortalFormPart, PortalFormShot } from "../../../../shotTypes"
import Word from "../Word"
import styles from "./index.module.scss"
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
          <Word cell={part.text} />
        </span>
      )
    case "radio":
      return (
        <span className="formShot-radio">
          <i className={clsx(part.isOn && "is-checked")} />
          <Word cell={part.name} />
        </span>
      )
    case "hint":
      return (
        <span className="formShot-hint">
          <Word cell={part.text} />
        </span>
      )
    case "button":
      return (
        <span className="formShot-button">
          <Word cell={part.name} />
        </span>
      )
    case "sum":
      return (
        <span className="formShot-sum">
          <span>
            <Word cell={part.name} isBare />:
          </span>
          <em className="formShot-text--red">{part.value}</em>
        </span>
      )
  }
})

type FormShotProps = {
  shot: PortalFormShot
}

/** 框線表單：左邊欄名，右邊值 */
const FormShot = memo(({ shot }: FormShotProps) => (
  <div className={styles.formShot}>
    {shot.title && (
      <div className="formShot-title">
        <Word cell={shot.title} />
      </div>
    )}
    <div className="formShot-table">
      {shot.rows.map((row, i) => (
        <div key={i} className="formShot-row">
          <div className="formShot-name">
            {row.isRequired && <em className="formShot-text--red">*</em>}
            <Word cell={row.name} />
          </div>
          <div className="formShot-value">
            {row.parts.map((part, k) => (
              <Part key={k} part={part} />
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
))

export default FormShot
