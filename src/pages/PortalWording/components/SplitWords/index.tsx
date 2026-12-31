import { PORTAL_SPLIT_LEAD, PORTAL_SPLIT_WORDS } from "../../splitWords"
import AskLink from "../AskLink"
import styles from "./index.module.scss"
import Rich from "@/components/SpecPage/components/Rich"
import { parseSpecRef } from "@/components/SpecPage/constants"

/** 同一個字，不同地方改成不同的新字：現在 → 哪裡 → 改成 */
const SplitWords = () => (
  <div className={styles.splitWords}>
    {/* 沒列到的地方怎麼辦 & 譯文在哪裡 */}
    <div className="splitWords-lead">
      <Rich text={PORTAL_SPLIT_LEAD} />
    </div>

    <table>
      <thead>
        <tr>
          <th>現在</th>
          <th>哪裡</th>
          <th className="splitWords-after">改成</th>
        </tr>
      </thead>
      {/* 同一個舊字一組 */}
      {PORTAL_SPLIT_WORDS.map(({ now, places }) => (
        <tbody key={now}>
          {places.map(({ place, after, ask }, i) => (
            <tr key={place}>
              {i === 0 && (
                <th scope="rowgroup" rowSpan={places.length}>
                  {now}
                </th>
              )}
              <td>{place}</td>
              <td className="splitWords-after">
                <div>
                  <b>{after || "拿掉"}</b>
                  {ask && <AskLink pending="ask" asks={[parseSpecRef(ask)]} />}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      ))}
    </table>
  </div>
)

export default SplitWords
