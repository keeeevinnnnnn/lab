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
    const key = [source.no, source.way, source.sheet, source.place].join(" ")
    groups.set(key, [...(groups.get(key) ?? []), source])
  })
  /** 好幾筆要分開寫的，沒有標明地方就寫是哪一筆 */
  const hasRow = groups.size > 1 && !sources.some(({ place }) => place)

  return (
    <div className={styles.sources}>
      {[...groups].map(([key, items]) => {
        const [first] = items
        if (!first) return null
        const { no, row, shortWay, sheet, place } = first
        /** 這幾筆叫什麼 */
        const name = hasRow ? items.map((it) => it.row).join("、") : place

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
            {name && `${name}：`}
            {[shortWay, sheet].filter(Boolean).join(" ")}
            <span className="sources-no">{no} ›</span>
          </button>
        )
      })}
    </div>
  )
})

Sources.displayName = "Sources"

export default Sources
