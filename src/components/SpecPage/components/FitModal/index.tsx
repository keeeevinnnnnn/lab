import { SPEC_RESET_HOVER, SPEC_SCREEN_DIALOG_POP } from "../../animations"
import { SPEC_FIT_MODAL_GAP } from "../../constants"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { defineModal } from "@/model/ui/useModal"
import { useMemoizedFn } from "ahooks"
import { useState, type ReactNode } from "react"

type FitModalProps = {
  /** 畫面的設計寬度 */
  width: number
  children: ReactNode
}

/** 放大看的示意畫面：照原尺寸，視窗放不下才縮 */
const FitModal = defineModal<FitModalProps>(
  ({ Dialog, onModalClose, width, children }) => {
    /** 視窗放得下的倍率 */
    const [scale] = useState(() =>
      Math.min(1, (window.innerWidth - SPEC_FIT_MODAL_GAP) / width),
    )

    const handleClose = useMemoizedFn(() => onModalClose())

    return (
      <Dialog className={styles.fitModal} {...SPEC_SCREEN_DIALOG_POP}>
        {/* 關閉 */}
        <div className="fitModal-head">
          <MotionButton
            className="fitModal-close"
            whileHover={SPEC_RESET_HOVER}
            onClick={handleClose}
          >
            關閉
            <span className="fitModal-key">Esc</span>
          </MotionButton>
        </div>

        {/* 畫面 */}
        <div className="fitModal-scroll">
          <div className="fitModal-body" style={{ width, zoom: scale }}>
            {children}
          </div>
        </div>
      </Dialog>
    )
  },
  { bgClose: true, bgClassName: styles.fitModalMask },
)

export default FitModal
