import { STICKY_CTA_DOCK_VARIANTS } from "../../animations"
import {
  STICKY_CTA_DAYS,
  STICKY_CTA_OPTIONS,
  STICKY_CTA_SCROLL_THRESHOLD,
} from "../../constants"
import useDemoVariant from "../../hooks/useDemoVariant"
import type { StickyCtaVariant } from "../../types"
import DemoCard from "../DemoCard"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { motion } from "framer-motion"
import { memo, type UIEvent, useRef, useState } from "react"

type PhoneProps = {
  /** 做法 */
  variant: StickyCtaVariant
}

/** 假活動頁：可捲動的內容 → 懸底按鈕 */
const Phone = memo(({ variant }: PhoneProps) => {
  /** 懸底按鈕是否顯示 */
  const [isDockShown, setIsDockShown] = useState(variant !== "inline")
  /** 上一次的捲動位置 */
  const lastTopRef = useRef(0)
  /** 頁面裡的那顆按鈕 */
  const inlineRef = useRef<HTMLDivElement>(null)

  /** 捲動 → 照做法決定懸底按鈕要不要顯示 */
  const handleScroll = useMemoizedFn((event: UIEvent<HTMLDivElement>) => {
    const scroller = event.currentTarget
    const top = scroller.scrollTop

    // 頁內那顆的底邊捲出上緣 → 懸底的接手
    if (variant === "inline") {
      const inline = inlineRef.current
      if (inline) setIsDockShown(inline.offsetTop + inline.offsetHeight < top)
      return
    }
    if (variant !== "glassUp") return

    const delta = top - lastTopRef.current
    if (Math.abs(delta) < STICKY_CTA_SCROLL_THRESHOLD) return
    lastTopRef.current = top
    /** 已經捲到底 */
    const isAtEnd =
      top + scroller.clientHeight >=
      scroller.scrollHeight - STICKY_CTA_SCROLL_THRESHOLD
    setIsDockShown(delta < 0 || isAtEnd)
  })

  return (
    <div
      className={clsx("stickyCtaDemo-phone", `stickyCtaDemo-phone--${variant}`)}
    >
      {/* 可捲動的內容：主視覺 → 存款卡 → 七天獎勵 → 大獎 → 說明 */}
      <div className="stickyCtaDemo-scroll" onScroll={handleScroll}>
        <div className="stickyCtaDemo-hero">
          <span className="stickyCtaDemo-heroTitle">WEEKLY PASS</span>
          <span className="stickyCtaDemo-heroSub">Rewards All Week</span>
        </div>

        <div className="stickyCtaDemo-offer">
          <span className="stickyCtaDemo-offerTitle">Deposit ₱500</span>
          <span className="stickyCtaDemo-offerText">
            Activate the pass and enjoy 7 days of rewards.
          </span>
          {/* 頁面裡的那顆按鈕 */}
          {variant === "inline" && (
            <div className="stickyCtaDemo-inline" ref={inlineRef}>
              <MotionButton className="stickyCtaDemo-btn">
                Deposit Now
              </MotionButton>
            </div>
          )}
        </div>

        <div className="stickyCtaDemo-days">
          <span className="stickyCtaDemo-daysTitle">7-Day Rewards Preview</span>
          {STICKY_CTA_DAYS.map((item) => (
            <div key={item.day} className="stickyCtaDemo-day">
              <span className="stickyCtaDemo-dayTag">Day {item.day}</span>
              <span className="stickyCtaDemo-dayName">Daily Rewards</span>
              <span className="stickyCtaDemo-dayValue">₱{item.credit}</span>
              <span className="stickyCtaDemo-dayName">Task Rewards</span>
              <span className="stickyCtaDemo-dayValue">
                {item.points} Points
              </span>
            </div>
          ))}
        </div>

        <div className="stickyCtaDemo-prizes">
          <div className="stickyCtaDemo-prize">
            <span className="stickyCtaDemo-prizeName">Check-in</span>
            <span className="stickyCtaDemo-prizeValue">₱500</span>
          </div>
          <div className="stickyCtaDemo-prize">
            <span className="stickyCtaDemo-prizeName">Tasks</span>
            <span className="stickyCtaDemo-prizeValue">5,000</span>
          </div>
        </div>

        <p className="stickyCtaDemo-terms">
          Rewards are credited automatically every day once the pass is active.
          Unclaimed task rewards expire at the end of the day.
        </p>
      </div>

      {/* 懸底：底欄 → 按鈕 */}
      <motion.div
        className="stickyCtaDemo-dock"
        variants={STICKY_CTA_DOCK_VARIANTS}
        initial={false}
        animate={isDockShown ? "shown" : "hidden"}
      >
        <MotionButton className="stickyCtaDemo-btn stickyCtaDemo-btn--dock">
          Deposit Now
        </MotionButton>
      </motion.div>
    </div>
  )
})

/** 懸底按鈕：五種做法切換 */
const StickyCtaDemo = memo(() => {
  /** 當前做法 */
  const { variant, variantLabel, changeVariant } = useDemoVariant(
    STICKY_CTA_OPTIONS,
    "bar",
  )

  /** 當前做法的說明 */
  const note =
    STICKY_CTA_OPTIONS.find((option) => option.value === variant)?.note ?? ""

  return (
    <DemoCard
      className={styles.stickyCtaDemo}
      title="懸底按鈕"
      variant={variant}
      variantLabel={variantLabel}
      desc="A 實心底欄把內容與按鈕分成兩塊；B 半透明漸層底蓋在內容上；C 只有一顆毛玻璃按鈕，內容從後面滑過；D 往下看時收起、往回滑才出現；E 頁面裡那顆滑走後懸底的才接手。"
      toolbar={
        <div className="stickyCtaDemo-toolbar">
          {STICKY_CTA_OPTIONS.map((option) => (
            <MotionButton
              key={option.value}
              className={clsx(
                "stickyCtaDemo-option",
                option.value === variant && "stickyCtaDemo-option--active",
              )}
              onClick={() => changeVariant(option.value)}
            >
              {option.label}
            </MotionButton>
          ))}
        </div>
      }
    >
      <DemoCard.Col label={note}>
        <Phone key={variant} variant={variant} />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default StickyCtaDemo
