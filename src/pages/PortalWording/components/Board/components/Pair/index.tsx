import type { PortalShot } from "../../../../shotTypes"
import { BoardContext, useBoard } from "../../boardContext"
import Head from "../Head"
import Shot from "../Shot"
import styles from "./index.module.scss"
import { memo, useMemo } from "react"

type PairProps = {
  shot: PortalShot
}

/** 左右並排的兩張圖：要改的字 & 改完的樣子 → 點開的字 */
const Pair = memo(({ shot }: PairProps) => {
  /** 這張大圖的字 & 展開哪一個 */
  const board = useBoard()

  /** 同一張大圖，畫成改完的樣子 */
  const done = useMemo(() => ({ ...board, isDone: true }), [board])

  return (
    <div>
      <div className={styles.pair}>
        {/* 這一組叫什麼：同一節有好幾張圖才顯示 */}
        {shot.name && <div className="pair-name">{shot.name}</div>}

        {/* 要改的字 */}
        <figure className="pair-shot" data-hero-last>
          <figcaption>
            <Head />
          </figcaption>
          <Shot shot={shot} />
        </figure>

        {/* 改完的樣子 */}
        <BoardContext.Provider value={done}>
          <figure className="pair-shot">
            <figcaption>
              <Head />
            </figcaption>
            <Shot shot={shot} />
          </figure>
        </BoardContext.Provider>
      </div>

      {/* 點開的字 */}
      {board.panel}
    </div>
  )
})

Pair.displayName = "Pair"

export default Pair
