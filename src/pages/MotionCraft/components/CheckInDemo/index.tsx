import CheckInStrip from "../CheckInStrip"
import { CHECKIN_RECIPES } from "../CheckInStrip/animations"
import DemoCard from "../DemoCard"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import { memo, useState } from "react"

/** 簽到進程：進場 → 點今天抽獎 → 抽完獎寫回日格 */
const CheckInDemo = memo(() => {
  /** 重播輪次 */
  const [round, setRound] = useState(0)

  /** 點重播 → 日格重掛載 */
  const handleReplay = useMemoizedFn(() => setRound((prev) => prev + 1))

  return (
    <DemoCard
      className={styles.checkInDemo}
      title="簽到進程"
      desc="橫向滾動的一排日格，今天是主角。進場順著「已簽到哪」從左掃到今天、滾動跟著走；兩端箭頭一格一格看。點今天開九宮格抽獎：Draw 空轉等結果、結果回來減速停在中獎格、Collect 接結果彈窗、Claim 關窗後獎翻進今天這格再蓋章。"
      toolbar={
        <MotionButton className="checkInDemo-replay" onClick={handleReplay}>
          重播
        </MotionButton>
      }
    >
      <DemoCard.Col label="逐格點亮">
        <CheckInStrip key={round} recipe={CHECKIN_RECIPES.light} />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default CheckInDemo
