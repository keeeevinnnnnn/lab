import { PRESS_SCALE_TAP } from "../../animations"
import DemoCard from "../DemoCard"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import clsx from "clsx"
import { memo } from "react"

/** 按壓回饋：平面鈕向內縮 / 底圖鈕下沉 */
const PressDemo = memo(() => (
  <DemoCard
    className={styles.pressDemo}
    title="按壓回饋"
    desc="手指按下去要有東西回應。平面按鈕向內縮到 0.97，有底圖、有厚度的按鈕才用下沉 2px，兩者不疊。"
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
  </DemoCard>
))

export default PressDemo
