import { PORTAL_SPLIT_LEAD, PORTAL_SPLIT_WORDS } from "../../splitWords"
import styles from "./index.module.scss"
import Rich from "@/components/SpecPage/components/Rich"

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
      {/* 同一個舊字一組，只在第一列寫 */}
      {PORTAL_SPLIT_WORDS.map(({ now, places }) => (
        <tbody key={now}>
          {places.map(({ place, after }, i) => (
            <tr key={place}>
              <th scope="row">{i === 0 && now}</th>
              <td>{place}</td>
              <td className="splitWords-after">
                <b>{after || "拿掉"}</b>
              </td>
            </tr>
          ))}
        </tbody>
      ))}
    </table>
  </div>
)

export default SplitWords
