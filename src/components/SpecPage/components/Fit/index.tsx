import { SPEC_RESET_HOVER } from "../../animations"
import { SPEC_FIT_ENLARGE_BELOW, SPEC_FIT_MIN_SCALE } from "../../constants"
import FitModal from "../FitModal"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import NiceModal from "@ebay/nice-modal-react"
import { useMemoizedFn, useSize } from "ahooks"
import { memo, useRef, type ReactNode } from "react"

type FitProps = {
  /** 畫面的設計寬度 */
  width: number
  children: ReactNode
}

/**
 * 照設計寬度畫的寬畫面（後台表格這類）。
 * 側邊欄放不下 → 整張等比縮小，縮到字還看得清為止，再放不下就左右捲動。
 * 有縮小 → 多一顆「放大」開原尺寸。
 * 用在每一頁的示意畫面：裡面的內容要自帶樣式，放大時會畫在頁面外
 */
const Fit = memo(({ width, children }: FitProps) => {
  /** 量可用寬度的外框 */
  const boxRef = useRef<HTMLDivElement>(null)

  /** 外框目前的大小 */
  const size = useSize(boxRef)

  /** 剛好放進外框要縮到幾倍 */
  const fitScale = size?.width ? Math.min(1, size.width / width) : 1
  /** 實際縮到幾倍 */
  const scale = Math.max(SPEC_FIT_MIN_SCALE, fitScale)
  /** 小到要給放大鈕 */
  const canEnlarge = scale < SPEC_FIT_ENLARGE_BELOW

  /** 開原尺寸的畫面 */
  const handleEnlarge = useMemoizedFn(() =>
    NiceModal.show(FitModal, { width, children }),
  )

  return (
    <div
      ref={boxRef}
      className={styles.specFit}
      data-shot="wide"
      data-width={width}
    >
      {/* 放大 */}
      {canEnlarge && (
        <div className="specFit-bar">
          <MotionButton
            className="specFit-btn"
            whileHover={SPEC_RESET_HOVER}
            onClick={handleEnlarge}
          >
            ⤢ 放大
          </MotionButton>
        </div>
      )}

      {/* 畫面：量到寬度才畫 */}
      {size && (
        <div className="specFit-scroll">
          <div className="specFit-body" style={{ width, zoom: scale }}>
            {children}
          </div>
        </div>
      )}
    </div>
  )
})

Fit.displayName = "Fit"

export default Fit
