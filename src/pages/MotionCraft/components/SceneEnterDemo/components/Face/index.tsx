import clsx from "clsx"
import type { ReactNode } from "react"

type BackdropProps = {
  /** 帶不帶主視覺的圖 */
  hasBanner?: boolean
}

/** 整頁的底：底色 & 主視覺 */
export const Backdrop = ({ hasBanner }: BackdropProps) => (
  <span className="sceneEnterDemo-backdrop">
    {hasBanner && <span className="sceneEnterDemo-banner" />}
  </span>
)

type FaceProps = {
  /** 正在攤開，要自己帶著背後那一段底 */
  isFolding: boolean
  /** 主要的那一面 */
  isMain?: boolean
  /** 主視覺的圖有蓋到這一條 */
  hasBanner?: boolean
  className?: string
  children?: ReactNode
}

/** 整頁橫切的一條：背後那一段底 → 內容 → 明暗 */
const Face = ({
  isFolding,
  isMain,
  hasBanner,
  className,
  children,
}: FaceProps) => (
  <div
    className={clsx("sceneEnterDemo-face", className)}
    data-face={isMain ? "main" : "side"}
  >
    {isFolding && (
      <span className="sceneEnterDemo-sheet">
        <Backdrop hasBanner={hasBanner} />
      </span>
    )}
    {children}
    {isFolding && <span className="sceneEnterDemo-shade" />}
  </div>
)

export default Face
