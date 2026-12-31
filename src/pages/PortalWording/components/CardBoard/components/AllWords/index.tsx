import { PORTAL_LOCAL_LANGS } from "../../../../constants"
import type { PortalBoardGroup } from "../../../../types"
import styles from "./index.module.scss"
import GoLink from "@/components/SpecPage/components/GoLink"
import { memo } from "react"

type AllWordsProps = {
  groups: PortalBoardGroup[]
}

/** 全部列出來：改的地方一樣的一組，現在 → 改成 → 三種譯文 */
const AllWords = memo(({ groups }: AllWordsProps) => (
  <div className={styles.allWords}>
    <table>
      <thead>
        <tr>
          {["現在", "改成", ...PORTAL_LOCAL_LANGS].map((name) => (
            <th key={name}>{name}</th>
          ))}
        </tr>
      </thead>
      {groups.map(({ source, rows }, at) => (
        <tbody key={at}>
          {/* 改哪裡 → 幾個字 → 在改字清單的哪一節 */}
          <tr className="allWords-group">
            <th colSpan={PORTAL_LOCAL_LANGS.length + 2}>
              {source?.way ?? "改字清單沒有列到"}
              <span>{rows.length} 個字</span>
              {source && <GoLink no={source.no}>{source.no}</GoLink>}
            </th>
          </tr>
          {rows.map(({ key, now, after, locals, hint, source }) => (
            <tr key={key}>
              <td>
                {now || "現在沒有"}
                {source?.sheet && <small>{source.sheet}</small>}
              </td>
              <td className="allWords-after">
                {after || "拿掉"}
                {hint && <small>{hint}</small>}
              </td>
              {PORTAL_LOCAL_LANGS.map((lang, k) => (
                <td key={lang}>{locals[k] ?? "—"}</td>
              ))}
            </tr>
          ))}
        </tbody>
      ))}
    </table>
  </div>
))

AllWords.displayName = "AllWords"

export default AllWords
