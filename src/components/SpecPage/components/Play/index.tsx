import clsx from "clsx"
import { memo } from "react"

type PlayProps = {
  /** 右側正在顯示這一張畫面 */
  active: boolean
}

/** 看畫面的小鈕：「▸ 畫面」與「顯示中」兩種樣子 */
const Play = memo(({ active }: PlayProps) => (
  <span className={clsx("specSection-play", active && "specSection-play--on")}>
    <span className="specSection-playText specSection-playText--off">
      ▸ 畫面
    </span>
    <span className="specSection-playText specSection-playText--on">
      顯示中
    </span>
  </span>
))

Play.displayName = "Play"

export default Play
