import useDemoVariant from "../../hooks/useDemoVariant"
import type { CaptionFoldVariant } from "../../types"
import DemoCard from "../DemoCard"
import { CAPTION_FOLD_CARD_TAP } from "./animations"
import { CAPTION_FOLD_ITEMS, CAPTION_FOLD_OPTIONS } from "./constants"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { type CSSProperties, memo, type TransitionEvent, useState } from "react"

type GalleryProps = {
  /** 當前版本 */
  variant: CaptionFoldVariant
}

/** 圖卡列與下方說明 */
const Gallery = memo(({ variant }: GalleryProps) => {
  /** 選中第幾張 */
  const [active, setActive] = useState(0)
  /** 說明：顯示第幾張的、是不是展開著 */
  const [caption, setCaption] = useState({ index: 0, isShown: true })

  /** 點圖卡 → 圖卡列滑過去；說明先收起，或直接換 */
  const handlePick = useMemoizedFn((value: number) => {
    if (value === active) return
    setActive(value)
    setCaption((prev) =>
      variant === "settle"
        ? { ...prev, isShown: false }
        : { index: value, isShown: true },
    )
  })

  /** 圖卡列停好 → 換成新的說明並展開 */
  const handleSettled = useMemoizedFn((e: TransitionEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || e.propertyName !== "transform") return
    setCaption({ index: active, isShown: true })
  })

  return (
    <div className="captionFoldDemo-gallery">
      {/* 圖卡列 */}
      <div className="captionFoldDemo-viewport">
        <div
          className="captionFoldDemo-strip"
          style={{ "--active": active } as CSSProperties}
          onTransitionEnd={handleSettled}
        >
          {CAPTION_FOLD_ITEMS.map((item) => (
            <MotionButton
              key={item.value}
              className={clsx(
                "captionFoldDemo-card",
                item.value === active && "captionFoldDemo-card--active",
              )}
              whileTap={CAPTION_FOLD_CARD_TAP}
              onClick={() => handlePick(item.value)}
            >
              {item.title}
            </MotionButton>
          ))}
        </div>
      </div>

      {/* 說明 */}
      <p
        className={clsx(
          "captionFoldDemo-caption",
          caption.isShown && "captionFoldDemo-caption--shown",
        )}
      >
        {CAPTION_FOLD_ITEMS[caption.index].caption}
      </p>
    </div>
  )
})

/** 說明跟著主體收放：停好才展開與同時換兩版 */
const CaptionFoldDemo = memo(() => {
  /** 當前版本 */
  const { variant, changeVariant } = useDemoVariant(
    CAPTION_FOLD_OPTIONS,
    "settle",
  )

  /** 當前版本的說明 */
  const note =
    CAPTION_FOLD_OPTIONS.find((option) => option.value === variant)?.note ?? ""

  return (
    <DemoCard
      className={styles.captionFoldDemo}
      title="說明跟著主體收放"
      variant={variant}
      variantOptions={CAPTION_FOLD_OPTIONS}
      onVariantChange={changeVariant}
      desc="主體在移動時，掛在它下面的說明不要同時換字：主體一動說明就很快收起，等主體停好，新的說明才慢一點展開。眼睛一次只跟一樣東西。"
      note={note}
    >
      <DemoCard.Col>
        <Gallery key={variant} variant={variant} />
      </DemoCard.Col>
    </DemoCard>
  )
})

export default CaptionFoldDemo
