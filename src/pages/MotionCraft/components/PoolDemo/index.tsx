import { POOL_LIST } from "../../constants"
import DemoCard from "../DemoCard"
import PoolGridItem from "./components/PoolGridItem"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import { memo, useState } from "react"

/** 獎池列表：後端回幾個獎池就 map 幾個九宮格 item */
const PoolDemo = memo(() => {
  /** 重播輪次 */
  const [round, setRound] = useState(0)

  /** 點重播 → 列表重掛載 */
  const handleReplay = useMemoizedFn(() => setRound((prev) => prev + 1))

  return (
    <DemoCard
      className={styles.poolDemo}
      title="獎池九宮格列表"
      desc="第二個 tab：一個獎池一個容器，九宮格直接在列表裡，下方 1 / 5 / 10 抽。進場天女散花：中間格先蓋章現身，其餘 8 格從中間底下散到各自格位；抽獎是亮格隨機跳等結果、跳慢停在中獎格、多抽逐格點名加次數徽章。每個容器滾到才播。"
      toolbar={
        <MotionButton className="poolDemo-replay" onClick={handleReplay}>
          重播
        </MotionButton>
      }
    >
      <DemoCard.Col label="獎池列表 · 每個容器一組九宮格">
        <div key={round} className="poolDemo-list">
          {POOL_LIST.map((pool) => (
            <PoolGridItem
              key={pool.id}
              name={pool.name}
              cost={pool.cost}
              prizes={pool.prizes}
            />
          ))}
        </div>
      </DemoCard.Col>
    </DemoCard>
  )
})

export default PoolDemo
