import {
  WEEKLY_PASS_DEPOSIT,
  WEEKLY_PASS_GRAND,
  WEEKLY_PASS_REWARDS,
  WEEKLY_PASS_VIP,
  formatWeeklyPassPeso,
} from "../../../../constants"
import type { WeeklyPassState } from "../../../../types"
import { Banner, Mechanics, Part, PrizeIcon } from "../Parts"
import Tap from "@/components/SpecPage/components/Tap"
import clsx from "clsx"

type BuyPageProps = {
  /** 示意畫面的狀態 */
  state: WeeklyPassState
}

/** 購買頁：Banner → 方案卡 → 7 天獎勵 → Day 7 大獎 → General Mechanics */
const BuyPage = ({ state }: BuyPageProps) => (
  <>
    {/* 頂部 Banner */}
    <Part name="banner" focus={state.focus}>
      <Banner taps={state.taps} />
    </Part>

    {/* 方案卡 */}
    <Part name="plan" focus={state.focus} className="wpScreen-plan">
      <span className="wpScreen-planVip">VIP {WEEKLY_PASS_VIP}</span>
      <div className="wpScreen-planPrice">
        Deposit {formatWeeklyPassPeso(WEEKLY_PASS_DEPOSIT)}
      </div>
      <p className="wpScreen-planText">
        Activate the Weekly Bonus Pass and enjoy 7 days of daily rewards.
      </p>
      <Tap
        className={clsx(
          "wpScreen-btn",
          state.isProcessing && "wpScreen-btn--off",
        )}
        to={state.isProcessing ? undefined : state.taps?.["Get Pass"]}
        label="Get Pass"
      >
        {state.isProcessing ? "Processing…" : "Get Pass"}
      </Tap>
    </Part>

    {/* 7 天獎勵預覽 */}
    <Part name="preview" focus={state.focus} className="wpScreen-block">
      <div className="wpScreen-blockTitle">7-Day Rewards</div>
      {WEEKLY_PASS_REWARDS.map((day, index) => (
        <div key={index} className="wpScreen-preview">
          <span className="wpScreen-previewDay">Day {index + 1}</span>
          <div className="wpScreen-previewBody">
            <div className="wpScreen-previewLine">
              <PrizeIcon prize={day.checkin} />
              <span>Check-in Rewards</span>
              <b>{day.checkin.text}</b>
            </div>
            <div className="wpScreen-previewLine">
              <PrizeIcon prize={day.task} />
              <span>Daily Task Rewards</span>
              <b>{day.task.text}</b>
            </div>
          </div>
        </div>
      ))}
    </Part>

    {/* Day 7 大獎 */}
    <Part
      name="grand"
      focus={state.focus}
      className="wpScreen-block wpScreen-block--gold"
    >
      <div className="wpScreen-blockTitle">Day 7 Grand Prizes</div>
      <div className="wpScreen-grand">
        <div className="wpScreen-grandCell">
          <PrizeIcon prize={WEEKLY_PASS_GRAND.checkin} isGold />
          <span>Check-in</span>
          <b>{WEEKLY_PASS_GRAND.checkin.text}</b>
        </div>
        <div className="wpScreen-grandCell">
          <PrizeIcon prize={WEEKLY_PASS_GRAND.task} isGold />
          <span>Tasks</span>
          <b>{WEEKLY_PASS_GRAND.task.text}</b>
        </div>
      </div>
    </Part>

    {/* General Mechanics */}
    <Part name="mechanics" focus={state.focus}>
      <Mechanics />
    </Part>
  </>
)

export default BuyPage
