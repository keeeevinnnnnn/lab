import { useSpec } from "../../context"
import clsx from "clsx"
import { memo } from "react"

type PlayProps = {
  /** 右側正在顯示這一張畫面，而且是從這裡點的 */
  active: boolean
  /** 右側正在顯示同一張畫面，但是從別的小節點的 */
  echo?: boolean
}

/**
 * 看畫面的小鈕。
 * 一般外殼：「▸ 畫面」與「顯示中」兩種樣子，同一張但不是從這裡點的只標一個點。
 * 讀本外殼：只有一個手機圖示，正在顯示時變深色；原地打開的那一塊旁邊沒有畫面，不顯示
 */
const Play = memo(({ active, echo }: PlayProps) => {
  /** 用的是讀本外殼 & 畫的是原地打開的那一塊 */
  const { isBook, isPeek } = useSpec()

  if (isPeek) return null

  if (isBook)
    return (
      <span
        className={clsx(
          "specSection-play specSection-play--icon",
          active && "specSection-play--on",
        )}
        title={active ? "右邊正在顯示這一張" : "看這一列的畫面"}
      >
        <i className="specSection-playIcon" />
      </span>
    )

  return (
    <span
      className={clsx(
        "specSection-play",
        active && "specSection-play--on",
        echo && !active && "specSection-play--echo",
      )}
    >
      <span className="specSection-playText specSection-playText--off">
        ▸ 畫面
      </span>
      <span className="specSection-playText specSection-playText--on">
        顯示中
      </span>
    </span>
  )
})

Play.displayName = "Play"

export default Play
