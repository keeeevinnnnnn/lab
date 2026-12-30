import { PORTAL_LOCAL_LANGS } from "../../../../constants"
import type { PortalBoardGroup } from "../../../../types"
import styles from "./index.module.scss"
import Rich from "@/components/SpecPage/components/Rich"
import { useSpec } from "@/components/SpecPage/context"
import { memo } from "react"

type AllWordsProps = {
  groups: PortalBoardGroup[]
}

/** 全部列出來：改的地方一樣的一組，現在 → 改成 → 三種譯文 → 還有哪裡會一起變 */
const AllWords = memo(({ groups }: AllWordsProps) => {
  /** 跳到別的小節 */
  const { onJump } = useSpec()

  return (
    <div className={styles.allWords}>
      <table>
        <thead>
          <tr>
            {["現在", "改成", ...PORTAL_LOCAL_LANGS, "還有哪裡會一起變"].map(
              (name) => (
                <th key={name}>{name}</th>
              ),
            )}
          </tr>
        </thead>
        {groups.map(({ source, rows }, at) => (
          <tbody key={at}>
            {/* 改哪裡 → 幾個字 → 在改字清單的哪一節 */}
            <tr className="allWords-group">
              <th colSpan={PORTAL_LOCAL_LANGS.length + 3}>
                {source?.way ?? "改字清單沒有列到"}
                <span>{rows.length} 個字</span>
                {source && (
                  <button
                    type="button"
                    onClick={(event) =>
                      onJump(source.no, { el: event.currentTarget })
                    }
                  >
                    {source.no} ›
                  </button>
                )}
              </th>
            </tr>
            {rows.map((row, i) => {
              const { key, now, after, locals, also, hint } = row
              const sheet = row.source?.sheet
              /** 從這一列起，接連幾列寫的一樣 */
              const next = rows.findIndex((it, k) => k > i && it.also !== also)
              const span = (next < 0 ? rows.length : next) - i

              return (
                <tr key={key}>
                  <td>
                    {now || "現在沒有"}
                    {sheet && <small>{sheet}</small>}
                  </td>
                  <td className="allWords-after">
                    {after || "拿掉"}
                    {hint && <small>{hint}</small>}
                  </td>
                  {PORTAL_LOCAL_LANGS.map((lang, k) => (
                    <td key={lang}>{locals[k] ?? "—"}</td>
                  ))}
                  {(i === 0 || rows[i - 1]?.also !== also) && (
                    <td rowSpan={span} className="allWords-also">
                      {also ? <Rich text={also} /> : "只有這裡"}
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        ))}
      </table>
    </div>
  )
})

AllWords.displayName = "AllWords"

export default AllWords
