import Screen from "./components/Screen"
import {
  getWeeklyCardDepositSceneState,
  WEEKLY_CARD_DEPOSIT_DEFAULT_SCENE,
  WEEKLY_CARD_DEPOSIT_SCENES,
} from "./constants"
import { WEEKLY_CARD_DEPOSIT_SECTIONS } from "./content"
import type { WeeklyCardDepositSceneKey } from "./types"
import SpecPage from "@/components/SpecPage"
import { useMemoizedFn } from "ahooks"
import { useState } from "react"

/** 周卡改版：帶卡價進存款頁的待確認事項 */
const WeeklyCardDeposit = () => {
  /** 右側畫面目前的情境 */
  const [sceneKey, setSceneKey] = useState<WeeklyCardDepositSceneKey | null>(
    WEEKLY_CARD_DEPOSIT_DEFAULT_SCENE,
  )
  /** 示意畫面的狀態 */
  const [state, setState] = useState(() =>
    getWeeklyCardDepositSceneState(WEEKLY_CARD_DEPOSIT_DEFAULT_SCENE),
  )

  /** 切到某個情境，再點一次正在顯示的那個 → 回到進頁面時的畫面 */
  const handlePick = useMemoizedFn((value: WeeklyCardDepositSceneKey) => {
    const next = value === sceneKey ? WEEKLY_CARD_DEPOSIT_DEFAULT_SCENE : value
    setSceneKey(next)
    setState(getWeeklyCardDepositSceneState(next))
  })

  return (
    <SpecPage
      kicker="情境說明"
      title="周卡改版：存款送周卡"
      lead="在周卡頁點 Deposit 進存款頁之後，會碰到哪些情境"
      sections={WEEKLY_CARD_DEPOSIT_SECTIONS}
      scenes={WEEKLY_CARD_DEPOSIT_SCENES}
      sceneKey={sceneKey}
      onPick={handlePick}
      defaultScene={WEEKLY_CARD_DEPOSIT_DEFAULT_SCENE}
    >
      <Screen state={state} />
    </SpecPage>
  )
}

export default WeeklyCardDeposit
