import Screen from "./components/Screen"
import {
  WEEKLY_PASS_DEFAULT_SCENE,
  WEEKLY_PASS_GROUPS,
  WEEKLY_PASS_SCENES,
  getWeeklyPassState,
} from "./constants"
import { WEEKLY_PASS_SECTIONS } from "./content"
import type { WeeklyPassSceneKey } from "./types"
import SpecBook from "@/components/SpecBook"
import { useMemoizedFn } from "ahooks"

/** 規格書：周卡活動 v3 */
const WeeklyPass = () => {
  /** 畫出某個情境的示意畫面 */
  const renderScreen = useMemoizedFn((scene: WeeklyPassSceneKey) => (
    <Screen state={getWeeklyPassState(scene)} />
  ))

  return (
    <SpecBook
      kicker="規格書"
      title="周卡活動 v3"
      lead="Weekly Bonus Pass：規則、前台與管理後台"
      sections={WEEKLY_PASS_SECTIONS}
      scenes={WEEKLY_PASS_SCENES}
      defaultScene={WEEKLY_PASS_DEFAULT_SCENE}
      groups={WEEKLY_PASS_GROUPS}
      renderScreen={renderScreen}
    />
  )
}

export default WeeklyPass
