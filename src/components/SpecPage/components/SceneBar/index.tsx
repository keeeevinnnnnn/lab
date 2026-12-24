import { SPEC_RESET_HOVER } from "../../animations"
import type {
  SpecItemSide,
  SpecPickFrom,
  SpecScene,
  SpecSource,
} from "../../types"
import MotionButton from "@/components/MotionButton"
import clsx from "clsx"
import type { ReactNode } from "react"

type SceneBarProps = {
  /** 可以切過去的情境 */
  scenes: SpecScene[]
  /** 右側畫面目前的情境 */
  sceneKey: string | null
  /** 進頁面時的情境 */
  defaultScene?: string
  /** 這張畫面的出處，起始畫面沒有 */
  source: SpecSource | null
  /** 出處那一節現在在哪 */
  sourceSide: SpecItemSide
  /** 示意畫面上按了哪一顆鈕才到這一張 */
  tap?: string
  /** 情境鈕下面的操作鈕 */
  actions?: ReactNode
  onPick: (scene: string, from?: SpecPickFrom) => void
  /** 跳到某個小節 */
  onJump: (no: string) => void
}

/** 右欄欄頭：標題與出處 → 情境鈕 → 操作鈕 */
const SceneBar = ({
  scenes,
  sceneKey,
  defaultScene,
  source,
  sourceSide,
  tap,
  actions,
  onPick,
  onJump,
}: SceneBarProps) => {
  /** 欄頭有情境鈕可以按 */
  const hasSceneButtons = scenes.some((scene) => !scene.isHidden)
  /** 右側不是進頁面時的那張畫面 */
  const canReset = defaultScene !== undefined && sceneKey !== defaultScene

  return (
    <div className="specPage-top">
      <div className="specPage-topRow">
        <h2 className="specPage-topTitle">畫面</h2>
        {/* 出處：點了跳回那一節，不在眼前時多一個方向 */}
        {source && (
          <MotionButton
            className={clsx(
              "specPage-source",
              sourceSide !== "seen" && "specPage-source--away",
            )}
            onClick={() => onJump(source.no)}
          >
            <span className="specPage-sourceNo">{source.no}</span>
            <span className="specPage-sourceTitle">{source.title}</span>
            <i
              className={clsx(
                "specPage-sourceArrow",
                `specPage-sourceArrow--${sourceSide}`,
              )}
            />
          </MotionButton>
        )}
        {defaultScene !== undefined && (
          <MotionButton
            className={clsx("specPage-reset", canReset && "specPage-reset--on")}
            whileHover={SPEC_RESET_HOVER}
            onClick={() => onPick(defaultScene)}
          >
            ↺ 回到起始畫面
          </MotionButton>
        )}
      </div>

      {/* 按了哪一顆鈕才到這一張 */}
      {source && tap && <span className="specPage-tapped">按了「{tap}」</span>}

      {hasSceneButtons && (
        <span className="specPage-topSub">
          點規則旁的「▸ 畫面」，或直接操作
        </span>
      )}

      {/* 情境鈕：有放進欄頭的情境才顯示 */}
      {hasSceneButtons && (
        <div className="specPage-scenes">
          {scenes.map(
            (scene) =>
              !scene.isHidden && (
                <MotionButton
                  key={scene.value}
                  className={clsx(
                    "specPage-btn",
                    scene.value === sceneKey && "specPage-btn--main",
                  )}
                  onClick={() => onPick(scene.value)}
                >
                  {scene.label}
                </MotionButton>
              ),
          )}
        </div>
      )}

      {actions && <div className="specPage-actions">{actions}</div>}
    </div>
  )
}

export default SceneBar
