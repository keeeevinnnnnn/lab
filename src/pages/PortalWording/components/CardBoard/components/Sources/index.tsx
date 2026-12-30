import type { PortalWordSource } from "../../../../types"
import styles from "./index.module.scss"
import { useSpec } from "@/components/SpecPage/context"
import { memo } from "react"

type SourcesProps = {
  sources: PortalWordSource[]
}

/** 改哪裡：怎麼改 → 在改字清單的哪一節，點了跳過去 */
const Sources = memo(({ sources }: SourcesProps) => {
  /** 跳到別的小節 */
  const { onJump } = useSpec()

  /** 同一節、同一種改法的合成一行 */
  const groups = new Map<string, PortalWordSource[]>()
  sources.forEach((source) => {
    const key = [source.no, source.way, source.sheet].join(" ")
    groups.set(key, [...(groups.get(key) ?? []), source])
  })

  return (
    <div className={styles.sources}>
      {[...groups].map(([key, items]) => {
        const [first] = items
        if (!first) return null
        const { no, row, way, sheet } = first

        return (
          <button
            key={key}
            type="button"
            onClick={(event) =>
              onJump(
                no,
                { el: event.currentTarget },
                items.length > 1 ? undefined : row,
              )
            }
          >
            {/* 改的地方不只一個時，要寫是哪一筆 */}
            {groups.size > 1 && `${items.map((it) => it.row).join("、")}：`}
            {[way, sheet].filter(Boolean).join(" ")}
            <span className="sources-no">{no} ›</span>
          </button>
        )
      })}
    </div>
  )
})

Sources.displayName = "Sources"

export default Sources
