import { MascotArt } from "../../art"
import { SCENE_HALVES } from "../../constants"
import styles from "./index.module.scss"
import clsx from "clsx"
import { type CSSProperties, memo } from "react"

type LoadingProps = {
  /** 載入進度 0-100 */
  percent: number
}

/** 載入畫面：同一張疊成上下兩半，各露出一半 */
const Loading = memo(({ percent }: LoadingProps) => (
  <div className={clsx("loading-screen", styles.loading)}>
    {SCENE_HALVES.map((side) => (
      <div key={side} className={`loading-half loading-half--${side}`}>
        {/* 吉祥物 → 進度條 & 百分比 → Loading */}
        <div className="loading-body">
          <div className="loading-mascot">
            <MascotArt />
          </div>
          <div className="loading-progress">
            <div className="loading-track">
              <div
                className="loading-fill"
                style={{ "--percent": percent / 100 } as CSSProperties}
              />
              <span className="loading-edge" />
            </div>
            <span className="loading-percent">{percent}%</span>
          </div>
          <span className="loading-text">Loading</span>
        </div>
      </div>
    ))}
  </div>
))

export default Loading
