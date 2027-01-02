import { PORTAL_BOARDS } from "../../board"
import { getPortalThumbWidth, PORTAL_PAIRED_KINDS } from "../../constants"
import { BoardContext } from "../Board/boardContext"
import pairStyles from "../Board/components/Pair/index.module.scss"
import Shot from "../Board/components/Shot"
import boardStyles from "../Board/index.module.scss"
import styles from "./index.module.scss"
import clsx from "clsx"
import { memo, useContext, useMemo } from "react"

type ThumbProps = {
  /** 小節編號 */
  no: string
  /** 畫改完的樣子 */
  isDone: boolean
}

/** 一節的縮圖：只有示意圖，不帶抬頭與細節；選單沒有改完的那一張，照樣畫標記的 */
const Thumb = memo(({ no, isDone }: ThumbProps) => {
  /** 沒有點開任何字 */
  const closed = useContext(BoardContext)
  const board = PORTAL_BOARDS[no]
  /** 列表與選單，沒有就是彈窗與表單的第一張 */
  const singles = (board?.shots ?? []).filter(
    ({ kind }) => !PORTAL_PAIRED_KINDS.includes(kind),
  )
  const isPaired = singles.length === 0
  const shots = isPaired ? (board?.shots ?? []).slice(0, 1) : singles
  const context = useMemo(
    () => ({
      ...closed,
      crumb: board?.crumb,
      lines: board?.lines ?? closed.lines,
      isDone: isDone && (isPaired || !!board?.isStacked),
    }),
    [closed, board, isDone, isPaired],
  )

  return (
    <BoardContext.Provider value={context}>
      <div
        className={clsx(boardStyles.board, styles.thumb)}
        style={{ width: getPortalThumbWidth(board) }}
      >
        <div
          className={clsx(
            isPaired && [pairStyles.pair, styles.single],
            shots.length > 1 && "board-shots--side",
          )}
        >
          {shots.map((shot, i) => (
            <div
              key={i}
              className={
                isPaired ? "pair-shot" : `board-shot board-shot--${shot.kind}`
              }
            >
              <Shot shot={shot} />
            </div>
          ))}
        </div>
      </div>
    </BoardContext.Provider>
  )
})

Thumb.displayName = "Thumb"

export default Thumb
