import { PORTAL_LOCAL_LANGS, PORTAL_NONE } from "../../../../constants"
import type { PortalBoardWord } from "../../../../types"
import styles from "./index.module.scss"
import Rich from "@/components/SpecPage/components/Rich"
import { useSpec } from "@/components/SpecPage/context"
import { Fragment, memo } from "react"

type DetailsProps = {
  words: PortalBoardWord[]
}

/** 點開的字：現在 → 改版後 → 三種譯文 → 改哪裡，下面接不只換字的 */
const Details = memo(({ words }: DetailsProps) => {
  /** 跳到別的小節 */
  const { onJump } = useSpec()

  return (
    <div className={styles.details}>
      <table>
        <thead>
          <tr>
            {["現在", "改版後", ...PORTAL_LOCAL_LANGS, "改哪裡"].map((name) => (
              <th key={name}>{name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {words.map(({ id, now, after, locals, sources, more }) => (
            <Fragment key={id}>
              <tr className="details-word">
                <td className="details-now">{now || PORTAL_NONE}</td>
                <td className="details-after">{after || "（拿掉）"}</td>
                {PORTAL_LOCAL_LANGS.map((lang, i) => (
                  <td key={lang}>{locals[i] ?? "—"}</td>
                ))}
                <td>
                  {!sources.length && "—"}
                  {sources.map(({ no, row, way, sheet }) => (
                    <button
                      key={`${no}-${row}-${way}-${sheet}`}
                      type="button"
                      className="details-go"
                      onClick={(event) =>
                        onJump(no, { el: event.currentTarget }, row)
                      }
                    >
                      {/* 麵包屑一層一列，要寫是哪一層 */}
                      {sources.length > 1 && row !== now && `${row}：`}
                      {[way, sheet].filter(Boolean).join(" ")}
                      <span className="details-goNo">{no} ›</span>
                    </button>
                  ))}
                </td>
              </tr>
              {/* 不只換字：有寫才顯示 */}
              {more && (
                <tr className="details-note">
                  <td>不只換字</td>
                  <td colSpan={5}>
                    <Rich text={more} />
                  </td>
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  )
})

Details.displayName = "Details"

export default Details
