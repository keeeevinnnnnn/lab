import { getPortalAskName } from "../../constants"
import { PORTAL_SPLIT_LEAD, PORTAL_SPLIT_WORDS } from "../../splitWords"
import AskLink from "../AskLink"
import styles from "./index.module.scss"
import PeekHost from "@/components/SpecPage/components/PeekHost"
import PeekLink from "@/components/SpecPage/components/PeekLink"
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
      {/* 同一個舊字一組，只在第一列寫 */}
      {PORTAL_SPLIT_WORDS.map(({ now, places }) => (
        <tbody key={now}>
          {places.map(({ place, after, ask }, i) => {
            /** 等哪一題回覆 */
            const target = ask && parseSpecRef(ask)

            return (
              <PeekHost key={place} span={3}>
                <tr>
                  <th scope="row">{i === 0 && now}</th>
                  <td>{place}</td>
                  <td className="splitWords-after">
                    <div>
                      <b>{after || "拿掉"}</b>
                      {target && (
                        <AskLink pending="ask">
                          <PeekLink target={target}>
                            <b>{target.no}</b>
                            {getPortalAskName(target)}
                          </PeekLink>
                        </AskLink>
                      )}
                    </div>
                  </td>
                </tr>
              </PeekHost>
            )
          })}
        </tbody>
      ))}
    </table>
  </div>
)

export default SplitWords
