import Screen from "./components/Screen"
import StatusRow from "./components/StatusRow"
import {
  DAILY_SPEC_DEFAULT_SCENE,
  DAILY_SPEC_SAMPLE,
  DAILY_SPEC_SCENES,
  DAILY_SPEC_STATUSES,
  getDailySpecSceneState,
  settleDailySpecDeposit,
  submitDailySpecDeposit,
} from "./constants"
import { DAILY_SPEC_SECTIONS } from "./content"
import type { DailySpecSceneKey } from "./types"
import MotionButton from "@/components/MotionButton"
import SpecPage from "@/components/SpecPage"
import { useMemoizedFn } from "ahooks"
import { useMemo, useState } from "react"

/** 規格書示意頁：每日存款活動 */
const DailySpec = () => {
  /** 右側畫面目前的情境，手動操作過就是 null */
  const [sceneKey, setSceneKey] = useState<DailySpecSceneKey | null>(
    DAILY_SPEC_DEFAULT_SCENE,
  )
  /** 示意畫面的狀態 */
  const [state, setState] = useState(() =>
    getDailySpecSceneState(DAILY_SPEC_DEFAULT_SCENE),
  )

  /** 狀態圖例：每一種狀態畫出清單上那一列 */
  const samples = useMemo(
    () =>
      Object.fromEntries(
        DAILY_SPEC_STATUSES.map((status) => [
          status,
          <StatusRow key={status} row={{ ...DAILY_SPEC_SAMPLE, status }} />,
        ]),
      ),
    [],
  )
  const hasPending = state.used.includes("pending")
  const canSubmit = submitDailySpecDeposit(state) !== state

  /** 切到某個情境 */
  const handlePick = useMemoizedFn((value: DailySpecSceneKey) => {
    setSceneKey(value)
    setState(getDailySpecSceneState(value))
  })

  /** 勾券送出一筆 */
  const handleSubmit = useMemoizedFn(() => {
    setSceneKey(null)
    setState(submitDailySpecDeposit)
  })

  /** 最早那一筆處理中的入帳成功 */
  const handleSuccess = useMemoizedFn(() => {
    setSceneKey(null)
    setState((prev) => settleDailySpecDeposit(prev, "success"))
  })

  /** 最早那一筆處理中的沒領到獎 */
  const handleFail = useMemoizedFn(() => {
    setSceneKey(null)
    setState((prev) => settleDailySpecDeposit(prev, "failed"))
  })

  /** 過了 00:00 → 回到今天還沒存 */
  const handleNextDay = useMemoizedFn(() => handlePick("fresh"))

  return (
    <SpecPage
      kicker="規格書 · 第二期"
      title="每日存款活動"
      lead="4 · 前台會看到什麼"
      sections={DAILY_SPEC_SECTIONS}
      scenes={DAILY_SPEC_SCENES}
      sceneKey={sceneKey}
      onPick={handlePick}
      samples={samples}
      actions={
        <>
          <MotionButton
            className="specPage-btn"
            disabled={!canSubmit}
            onClick={handleSubmit}
          >
            勾券送出一筆
          </MotionButton>
          <MotionButton
            className="specPage-btn"
            disabled={!hasPending}
            onClick={handleSuccess}
          >
            入帳成功
          </MotionButton>
          <MotionButton
            className="specPage-btn"
            disabled={!hasPending}
            onClick={handleFail}
          >
            沒領到獎
          </MotionButton>
          <MotionButton className="specPage-btn" onClick={handleNextDay}>
            過了 00:00
          </MotionButton>
        </>
      }
    >
      <Screen state={state} />
    </SpecPage>
  )
}

export default DailySpec
