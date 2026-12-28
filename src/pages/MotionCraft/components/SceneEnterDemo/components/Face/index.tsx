import clsx from "clsx"
import type { ReactNode } from "react"

type BackdropProps = {
  /** 帶不帶主視覺的圖 */
  hasBanner?: boolean
}

/** 整頁的底：磚牆 → 主視覺 → 雪堆 */
export const Backdrop = ({ hasBanner }: BackdropProps) => (
  <span className="scenePhone-backdrop">
    {hasBanner && (
      <span className="scenePhone-banner">
        <span className="scenePhone-bannerClip">
          <span className="scenePhone-bannerArt" />
        </span>
        <span className="scenePhone-snow" />
      </span>
    )}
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
    className={clsx("scenePhone-face", className)}
    data-face={isMain ? "main" : "side"}
  >
    {isFolding && (
      <span className="scenePhone-sheet">
        <Backdrop hasBanner={hasBanner} />
      </span>
    )}
    {children && <div className="scenePhone-item">{children}</div>}
    {isFolding && <span className="scenePhone-shade" />}
  </div>
)

export default Face
