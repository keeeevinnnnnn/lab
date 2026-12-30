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
      <div className="portalScreen-lang">
        {/* 這個畫面在示意什麼 */}
        <Note text={state.caption} isOpen={state.isOpen} />
        <LangScreen view={state.view} />
      </div>
    ) : (
      <WordScreen page={state.page} block={state.block} focus={state.focus} />
    )}
  </div>
))

Screen.displayName = "Screen"

export default Screen
