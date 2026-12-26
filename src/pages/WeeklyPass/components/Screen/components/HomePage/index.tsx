import { WEEKLY_PASS_HOME_TILES } from "../../../../constants"
import type { WeeklyPassState } from "../../../../types"
import Tap from "@/components/SpecPage/components/Tap"

type HomePageProps = {
  /** 示意畫面的狀態 */
  state: WeeklyPassState
}

/** 首頁，或消息中心的站內信 */
const HomePage = ({ state }: HomePageProps) => {
  // 消息中心：一封周卡的站內信
  if (state.page === "msg")
    return (
      <div className="wpScreen-msgList">
        <div className="wpScreen-msg">
          <div className="wpScreen-msgHead">
            <i className="wpScreen-msgDot" />
            <b>Weekly Bonus Pass</b>
            <span>01/05 10:24</span>
          </div>
          <p className="wpScreen-msgText">
            Get your Weekly Bonus Pass and enjoy 7 days of daily rewards.
          </p>
          <Tap
            className="wpScreen-btn wpScreen-btn--small"
            to={state.taps?.["View Details"]}
            label="View Details"
          >
            View Details
          </Tap>
        </div>
        <div className="wpScreen-msg wpScreen-msg--read">
          <div className="wpScreen-msgHead">
            <b>System Notice</b>
            <span>01/03 09:00</span>
          </div>
          <p className="wpScreen-msgText">Scheduled maintenance completed.</p>
        </div>
      </div>
    )

  return (
    <div className="wpScreen-home">
      <div className="wpScreen-homeHero" />
      <div className="wpScreen-homeTitle">Hot Games</div>
      <div className="wpScreen-homeGrid">
        {WEEKLY_PASS_HOME_TILES.map((tile) => (
          <i key={tile} className="wpScreen-homeTile" />
        ))}
      </div>
    </div>
  )
}

export default HomePage
