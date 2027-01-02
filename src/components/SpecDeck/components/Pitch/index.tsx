import { DECK_BTN_HOVER } from "../../animations"
import { getSpecDeckTitleLines, getSpecDeckTitleSize } from "../../constants"
import type { SpecDeckBrief, SpecDeckChapter } from "../../types"
import Holds from "../Holds"
import Icon from "../Icon"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { memo } from "react"

type PitchProps = {
  brief: SpecDeckBrief
  /** 選到的一章，沒有就是總覽 */
  picked?: SpecDeckChapter
  /** 整份的第一節 */
  firstNo: string
  /** 打開某一節 */
  onOpen: (no: string) => void
}

/** 大畫面上面的一句話：總覽寫這份需求，選到一章就寫那一章改了什麼 */
const Pitch = memo(({ brief, picked, firstNo, onOpen }: PitchProps) => {
  const { headline, ready, holds = [] } = brief
  const lines = picked ? [picked.title] : getSpecDeckTitleLines(headline)

  const handleOpen = useMemoizedFn(() =>
    onOpen(picked ? (picked.items[0]?.no ?? firstNo) : (ready?.go ?? firstNo)),
  )

  return (
    <div className={styles.deckPitch}>
      {/* 標題 */}
      <h1
        className="deckPitch-title"
        style={{ fontSize: getSpecDeckTitleSize(lines) }}
      >
        {lines.map((line) => (
          <span
            key={line}
            className={clsx(/[，：]$/.test(line) && "deckPitch-line--hang")}
          >
            {line}
          </span>
        ))}
      </h1>

      {/* 這一章改完會怎樣 */}
      {picked && <p className="deckPitch-change">{picked.change}</p>}

      <div className="deckPitch-acts">
        <MotionButton
          className="deckPitch-btn deckPitch-btn--main"
          whileHover={DECK_BTN_HOVER}
          onClick={handleOpen}
        >
          {picked ? "打開這一章" : (ready?.text ?? "從第一章開始")}
          <Icon name="arrow" />
        </MotionButton>

        {/* 這一章先別動：在等誰 */}
        {picked?.stop && (
          <span className="deckPitch-wait">
            <i />
            {picked.stop}
          </span>
        )}

        {/* 總覽：先別動的幾件，有才顯示 */}
        {!picked && <Holds holds={holds} onOpen={onOpen} />}
      </div>
    </div>
  )
})

Pitch.displayName = "Pitch"

export default Pitch
