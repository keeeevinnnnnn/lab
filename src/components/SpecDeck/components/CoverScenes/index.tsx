import { arrangeScenes, type SceneLayout } from "./arrange"
import styles from "./index.module.scss"
import { memo, useLayoutEffect, useRef, useState, type ReactNode } from "react"

type CoverScenesProps = {
  scenes: string[]
  renderScreen: (scene: string) => ReactNode
  /** 示意畫面挑不出來時放這個 */
  fallback: ReactNode
}

/** 大畫面上的示意畫面：幾支手機並排，或一張後台 */
const CoverScenes = memo(
  ({ scenes, renderScreen, fallback }: CoverScenesProps) => {
    const rootRef = useRef<HTMLDivElement>(null)
    /** 放哪幾張、多大；null 是一張都挑不出來 */
    const [layout, setLayout] = useState<SceneLayout | null>()

    // 畫出來才知道是手機還是後台、有多高
    useLayoutEffect(() => {
      if (!rootRef.current) return
      setLayout(arrangeScenes(rootRef.current))
    }, [scenes])

    if (layout === null) return fallback

    return (
      <div
        ref={rootRef}
        className={styles.coverScenes}
        data-pics={layout?.kind ?? ""}
        data-short={layout?.isShort || undefined}
      >
        {scenes.map((scene, i) => {
          const pic = layout?.pics[i]
          return (
            <div
              key={scene}
              className="coverScenes-pic"
              data-pic
              hidden={layout && !pic}
              style={pic}
            >
              {renderScreen(scene)}
            </div>
          )
        })}
      </div>
    )
  },
)

CoverScenes.displayName = "CoverScenes"

export default CoverScenes
