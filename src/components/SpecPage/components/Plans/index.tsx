import type { SpecPlansBlock } from "../../types"
import Rich from "../Rich"
import styles from "./index.module.scss"
import { memo } from "react"

type PlansProps = {
  /** 還沒定的一件事與幾種做法 */
  block: SpecPlansBlock
}

/** 幾種做法並排，只看不能點：要決定的事 → 每一種叫什麼、會怎樣、原文相關的話 */
const Plans = memo(({ block }: PlansProps) => (
  <div className={styles.specPlans}>
    {/* 要決定的事 */}
    <div className="specPlans-lead">
      {block.tag && (
        <span className={`specSection-tag specSection-tag--${block.tag.tone}`}>
          {block.tag.label}
        </span>
      )}
      <strong className="specPlans-title">{block.lead}</strong>
    </div>

    {/* 每一種做法 */}
    <div className="specPlans-list">
      {block.items.map((item) => (
        <div key={item.name} className="specPlans-item">
          <strong className="specPlans-title">{item.name}</strong>
          <span className="specPlans-text">
            <Rich text={item.text} />
          </span>
          {item.source && (
            <span className="specPlans-source">
              <Rich text={item.source} />
            </span>
          )}
        </div>
      ))}
    </div>
  </div>
))

export default Plans
