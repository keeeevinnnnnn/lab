import {
  WEEKLY_PASS_GRAND,
  WEEKLY_PASS_TERMS,
  WEEKLY_PASS_VIP,
  formatWeeklyPassPeso,
  getWeeklyPassDailyView,
} from "../../../../constants"
import type { WeeklyPassState } from "../../../../types"
import { DayStrip, PrizeIcon } from "../Parts"
import Tap from "@/components/SpecPage/components/Tap"
import clsx from "clsx"

type DialogProps = {
  /** 示意畫面的狀態 */
  state: WeeklyPassState
}

/** 每日獎勵彈窗：上方 → 天數列 → 簽到獎勵 → 今天的任務 → Details */
export const DailyDialog = ({ state }: DialogProps) => {
  const { daily, taps } = state

  if (!daily) return null

  /** 要顯示的四份獎勵 */
  const view = getWeeklyPassDailyView(daily)

  return (
    <div
      className={clsx(
        "wpScreen-dialog",
        daily.hasCheckinGrand && "wpScreen-dialog--gold",
      )}
    >
      <Tap className="wpScreen-close" to={taps?.["✕"]} label="✕">
        ✕
      </Tap>

      {/* 上方：拿到簽到大獎時整塊換掉 */}
      {daily.hasCheckinGrand ? (
        <div className="wpScreen-dailyTop wpScreen-dailyTop--gold">
          <i className="wpScreen-trophy">🏆</i>
          <div className="wpScreen-dailyTitle">
            You earned the Check-in Grand Prize!
          </div>
          <div className="wpScreen-dailyGrand">
            <PrizeIcon prize={view.grandCheckin} isGold />
            <div className="wpScreen-rewardText">
              <span>Check-in Grand Prize</span>
              <b>{view.grandCheckin.text}</b>
            </div>
          </div>
        </div>
      ) : (
        <div className="wpScreen-dailyTop">
          <div className="wpScreen-dailyTitle">
            Day {daily.day} Daily Reward Successfully Claimed
          </div>
          <p className="wpScreen-dailyText">
            Your daily reward has been automatically credited to your account
          </p>
        </div>
      )}

      <div className="wpScreen-dailyBody">
        <DayStrip today={daily.day} missed={daily.missed} />

        {/* 簽到獎勵 */}
        <div className="wpScreen-reward">
          <div className="wpScreen-rewardMain">
            <PrizeIcon prize={view.checkin} />
            <div className="wpScreen-rewardText">
              <span>Check-in Rewards</span>
              <b>{view.checkin.text}</b>
            </div>
            <span className="wpScreen-credited">✓ Credited</span>
          </div>
        </div>

        {/* 今天的任務，任務大獎還有機會時多一行 */}
        <div
          className={clsx(
            "wpScreen-reward",
            daily.hasTaskGrandChance && "wpScreen-reward--goldFrame",
          )}
        >
          <div className="wpScreen-rewardMain">
            <PrizeIcon prize={view.task} />
            <div className="wpScreen-rewardText">
              <span>
                Daily Task: Deposit ≥ {formatWeeklyPassPeso(view.goal)}
              </span>
              <b>{view.task.text}</b>
            </div>
            {daily.isTaskDone ? (
              <span className="wpScreen-credited">✓ Credited</span>
            ) : (
              <span className="wpScreen-btn wpScreen-btn--small">Deposit</span>
            )}
          </div>
          {daily.hasTaskGrandChance && (
            <div className="wpScreen-rewardMain wpScreen-rewardMain--second">
              <PrizeIcon prize={view.grandTask} isGold />
              <div className="wpScreen-rewardText">
                <span>Task Grand Prize</span>
                <b>{view.grandTask.text}</b>
              </div>
            </div>
          )}
        </div>

        <Tap
          className="wpScreen-btn wpScreen-btn--wide"
          to={taps?.Details}
          label="Details"
        >
          Details
        </Tap>
      </div>
    </div>
  )
}

/** 離開提醒彈窗：標題 → 說明 → 兩個七日大獎 → Continue Deposit */
export const LeaveDialog = ({ state }: DialogProps) => (
  <div className="wpScreen-dialog">
    <Tap className="wpScreen-close" to={state.taps?.["✕"]} label="✕">
      ✕
    </Tap>
    <div className="wpScreen-dailyTop">
      <div className="wpScreen-dailyTitle">
        Wait! Don&apos;t miss your rewards!
      </div>
      <p className="wpScreen-dailyText">
        Get your VIP {WEEKLY_PASS_VIP} Pass now for 7 days of daily rewards,
        plus grand prizes on Day 7.
      </p>
    </div>
    <div className="wpScreen-dailyBody">
      <div className="wpScreen-grand">
        <div className="wpScreen-grandCell">
          <PrizeIcon prize={WEEKLY_PASS_GRAND.checkin} isGold />
          <span>Check-in Grand Prize</span>
          <b>{WEEKLY_PASS_GRAND.checkin.text}</b>
        </div>
        <div className="wpScreen-grandCell">
          <PrizeIcon prize={WEEKLY_PASS_GRAND.task} isGold />
          <span>Task Grand Prize</span>
          <b>{WEEKLY_PASS_GRAND.task.text}</b>
        </div>
      </div>
      <Tap
        className="wpScreen-btn wpScreen-btn--wide"
        to={state.taps?.["Continue Deposit"]}
        label="Continue Deposit"
      >
        Continue Deposit
      </Tap>
    </div>
  </div>
)

/** Rules Modal：標題 → 條文 */
export const RulesDialog = ({ state }: DialogProps) => (
  <div className="wpScreen-dialog">
    <Tap className="wpScreen-close" to={state.taps?.["✕"]} label="✕">
      ✕
    </Tap>
    <div className="wpScreen-dailyTop">
      <div className="wpScreen-dailyTitle">Terms and Conditions</div>
    </div>
    <ol className="wpScreen-terms">
      {WEEKLY_PASS_TERMS.map((line) => (
        <li key={line}>{line}</li>
      ))}
    </ol>
  </div>
)
