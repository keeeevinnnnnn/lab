import type { PortalWordSource } from "../../../../types"
import styles from "./index.module.scss"
import GoLink from "@/components/SpecPage/components/GoLink"
import { memo } from "react"

type SourcesProps = {
  sources: PortalWordSource[]
}

/** 改哪裡：怎麼改 → 在改字清單的哪一節，點了跳過去 */
const Sources = memo(({ sources }: SourcesProps) => {
  /** 同一節、同一種改法的合成一行 */
  const groups = new Map<string, PortalWordSource[]>()
  sources.forEach((source) => {
    const { no, way, sheet, place } = source
    const key = [no, way.name, sheet, place].join(" ")
    groups.set(key, [...(groups.get(key) ?? []), source])
  })
  /** 好幾筆要分開寫的，沒有標明地方就寫是哪一筆 */
  const hasRow = groups.size > 1 && !sources.some(({ place }) => place)

  return (
    <div className={styles.sources}>
      {[...groups].map(([key, items]) => {
        const [first] = items
        if (!first) return null
        const { no, row, way, sheet, place } = first
        /** 這幾筆叫什麼 */
        const name = hasRow ? items.map((it) => it.row).join("、") : place

        return (
          <div key={key}>
            {name && `${name}：`}
            {[way.short, sheet].filter(Boolean).join(" ")}{" "}
            <GoLink no={no} row={items.length > 1 ? undefined : row}>
              {no}
            </GoLink>
          </div>
        )
      })}
    </div>
  )
})

Sources.displayName = "Sources"

export default Sources
