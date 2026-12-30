import type { PortalWordingState } from "../../types"
import LangScreen from "./components/LangScreen"
import Note from "./components/Note"
import WordScreen from "./components/WordScreen"
import styles from "./index.module.scss"
import { memo } from "react"

type ScreenProps = {
  /** 示意畫面的狀態 */
  state: PortalWordingState
}

/** 示意畫面：語言切換的幾個畫面，或某一頁要改的字 */
const Screen = memo(({ state }: ScreenProps) => (
  <div className={styles.portalScreen}>
    {state.kind === "lang" ? (
      <>
        {/* 點了哪一列才出現的畫面，要說明它在示意什麼 */}
        {state.view === "mixed" && <Note text={state.caption} />}
        <LangScreen view={state.view} />
      </>
    ) : (
      <WordScreen page={state.page} block={state.block} focus={state.focus} />
    )}
  </div>
))

Screen.displayName = "Screen"

export default Screen
