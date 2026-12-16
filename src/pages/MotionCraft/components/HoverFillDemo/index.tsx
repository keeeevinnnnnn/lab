import {
  HOVER_FILL_ARROW_VARIANTS,
  HOVER_FILL_VARIANTS,
} from "../../animations"
import DemoCard from "../DemoCard"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { motion } from "framer-motion"
import { memo } from "react"

/** hover 填色：主站活動卡的箭頭鈕 */
const HoverFillDemo = memo(() => (
  <DemoCard
    className={styles.hoverFillDemo}
    title="hover 背景由內散開"
    desc="PC 滑鼠移上去，同色系較亮的底色從按鈕正中心往外撐滿；移開縮回比展開短。只動 scale，不重繪。手機沒有 hover，不受影響。"
  >
    <DemoCard.Col label="主站活動卡箭頭鈕 · 0.3s">
      <div className="hoverFillDemo-stage">
        {/* hover 觸發區 */}
        <motion.div
          className="hoverFillDemo-hit"
          initial="rest"
          animate="rest"
          whileHover="hover"
        >
          <MotionButton className="hoverFillDemo-btn">
            {/* 填色 */}
            <motion.span
              className="hoverFillDemo-fill"
              variants={HOVER_FILL_VARIANTS}
            />
            {/* 箭頭 */}
            <motion.span
              className="hoverFillDemo-arrow"
              variants={HOVER_FILL_ARROW_VARIANTS}
            />
          </MotionButton>
        </motion.div>
      </div>
    </DemoCard.Col>
  </DemoCard>
))

export default HoverFillDemo
