import {
  WEEKLY_PASS_VIP,
  formatWeeklyPassPeso,
  getWeeklyPassCardView,
} from "../../../../constants"
import type {
  WeeklyPassCard,
  WeeklyPassPart,
  WeeklyPassResult,
  WeeklyPassSceneKey,
} from "../../../../types"
import { Banner, DayStrip, Mechanics, Part, PrizeIcon } from "../Parts"
import clsx from "clsx"
import type { ReactNode } from "react"

type PassPageProps = {
  /** 持卡頁的狀態 */
  card: WeeklyPassCard
  /** 正在講的那一塊 */
  focus?: WeeklyPassPart
  /** 畫面上的鈕按了去哪 */
  taps?: Record<string, WeeklyPassSceneKey | null>
}

/** 持卡頁：Banner → 卡名 → Day 7 大獎 → 天數列 → 簽到卡 → 任務卡 → General Mechanics */
const PassPage = ({ card, focus, taps }: PassPageProps) => {
  /** 整頁要顯示什麼 */
  const view = getWeeklyPassCardView(card)
  /** 大獎兩格：簽到在左、任務在右 */
  const grandCells = [
    {
      title: "Check-in Grand Prize",
      prize: view.grandCheckin,
      ...view.grand.checkin,
    },
    { title: "Task Grand Prize", prize: view.grandTask, ...view.grand.task },
  ]
  /** 一份獎勵右邊顯示的結果 */
  const results: Record<WeeklyPassResult, ReactNode> = {
    credited: <span className="wpScreen-credited">✓ Credited</span>,
    missed: <span className="wpScreen-missed">Missed</span>,
    action: (
      <span className="wpScreen-btn wpScreen-btn--small">
        {view.taskKind === "deposit" ? "Deposit" : "Play Now"}
      </span>
    ),
    none: null,
  }

  return (
    <>
      {/* 頂部 Banner */}
      <Part name="banner" focus={focus}>
        <Banner taps={taps} />
      </Part>

      <div className="wpScreen-card">
        {/* 卡片信息 */}
        <Part name="info" focus={focus} className="wpScreen-cardName">
          <i className="wpScreen-crown">♛</i>
          VIP {WEEKLY_PASS_VIP} Pass
        </Part>

        {/* Day 7 大獎兩格 */}
        <Part
          name="grand"
          focus={focus}
          className="wpScreen-block wpScreen-block--gold wpScreen-block--inner"
        >
          <div className="wpScreen-blockTitle">Day 7 Grand Prizes</div>
          <div className="wpScreen-grand">
            {grandCells.map((cell) => (
              <div
                key={cell.title}
                className={clsx(
                  "wpScreen-grandCell",
                  cell.isMissed && "wpScreen-grandCell--missed",
                )}
              >
                <PrizeIcon prize={cell.prize} isGold />
                <span>{cell.title}</span>
                <b>{cell.prize.text}</b>
                {cell.isMissed && (
                  <span className="wpScreen-missed">Missed</span>
                )}
                {!cell.isMissed && card.isGrandIn && (
                  <span className="wpScreen-credited">✓ Credited</span>
                )}
                {!cell.isMissed && !card.isGrandIn && (
                  <span className="wpScreen-count">{cell.count} / 7</span>
                )}
              </div>
            ))}
          </div>
        </Part>

        {/* 天數列 */}
        <Part name="days" focus={focus}>
          <DayStrip
            today={card.today}
            missed={view.missed}
            view={card.view}
            taps={taps}
          />
        </Part>

        {/* 簽到卡 */}
        <Part
          name="checkin"
          focus={focus}
          className={clsx(
            "wpScreen-reward",
            view.checkinResult === "missed" && "wpScreen-reward--missed",
          )}
        >
          <div className="wpScreen-rewardMain">
            <PrizeIcon prize={view.checkin} />
            <div className="wpScreen-rewardText">
              <span>Check-in Rewards</span>
              <b>{view.checkin.text}</b>
            </div>
            {results[view.checkinResult]}
          </div>
        </Part>

        {/* 任務卡 */}
        <Part
          name="task"
          focus={focus}
          className={clsx(
            "wpScreen-reward",
            view.taskResult === "missed" && "wpScreen-reward--missed",
          )}
        >
          <div className="wpScreen-rewardMain">
            <PrizeIcon prize={view.task} />
            <div className="wpScreen-rewardText">
              <span>Daily Task Rewards</span>
              <b>{view.task.text}</b>
            </div>
            {results[view.taskResult]}
          </div>
          <div className="wpScreen-task">
            <span>
              Daily Task: {view.taskKind === "deposit" ? "Deposit" : "Bet"} ≥{" "}
              {formatWeeklyPassPeso(view.goal)}
            </span>
            {view.progress !== null && (
              <span>
                {formatWeeklyPassPeso(view.progress)} /{" "}
                {formatWeeklyPassPeso(view.goal)}
              </span>
            )}
          </div>
          {view.progress !== null && (
            <div className="wpScreen-bar">
              <i style={{ width: `${(view.progress / view.goal) * 100}%` }} />
            </div>
          )}
        </Part>
      </div>

      {/* General Mechanics */}
      <Part name="mechanics" focus={focus}>
        <Mechanics />
      </Part>
    </>
  )
}

export default PassPage
