import {
  PRESS_CARD_TAP,
  PRESS_CLIPPED_TAP,
  PRESS_SCALE_TAP,
} from "../../animations"
import DemoCard from "../DemoCard"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import clsx from "clsx"
import { memo } from "react"

/** 按壓回饋：平面鈕 / 底圖鈕 / 整張大卡 / 裁切容器內的按鈕 */
const PressDemo = memo(() => (
  <DemoCard
    className={styles.pressDemo}
    title="按壓回饋"
    desc="手指按下去要有東西回應。平面按鈕向內縮到 0.97，有底圖、有厚度的才下沉 2px；整張可點的大卡縮到 0.98，被容器裁住、貼邊的按鈕只往內縮。四種擇一，不疊。"
  >
    <DemoCard.Col label="scale 0.97">
      <MotionButton className="pressDemo-btn" whileTap={PRESS_SCALE_TAP}>
        Claim
      </MotionButton>
    </DemoCard.Col>
    <DemoCard.Col label="y 2 底圖鈕">
      <MotionButton className={clsx("pressDemo-btn", "pressDemo-btn--raised")}>
        Claim
      </MotionButton>
    </DemoCard.Col>
    <DemoCard.Col label="scale 0.98 整張大卡">
      <MotionButton className="pressDemo-poster" whileTap={PRESS_CARD_TAP}>
        <span className="pressDemo-posterTitle">Weekly Bonus</span>
        <span className="pressDemo-posterNote">Tap the card</span>
      </MotionButton>
    </DemoCard.Col>
    <DemoCard.Col label="scale 0.96 裁切容器內">
      {/* 裁切容器：兩顆按鈕貼滿四邊 */}
      <div className="pressDemo-clip">
        <MotionButton
          className="pressDemo-clipBtn"
          whileTap={PRESS_CLIPPED_TAP}
        >
          Slots
        </MotionButton>
        <MotionButton
          className="pressDemo-clipBtn"
          whileTap={PRESS_CLIPPED_TAP}
        >
          Live
        </MotionButton>
      </div>
    </DemoCard.Col>
  </DemoCard>
))

export default PressDemo
