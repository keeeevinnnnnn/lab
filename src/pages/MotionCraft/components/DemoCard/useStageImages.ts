import { isPageMorphingBack } from "../../pageMorph"
import { loadCompareImages } from "../ComparePage/constants"
import { STAGE_IMAGES_MARGIN } from "./constants"
import { useMemoizedFn } from "ahooks"
import { useEffect, useRef, useState } from "react"

type StageImagesOptions = {
  /** 展示區自己會等圖，外框不用等 */
  isSelfLoading: boolean
  /** 圖到齊了 */
  onReady?: () => void
}

/**
 * 等展示區裡手機畫面的圖，快捲到才開始載。
 * 沒有手機畫面、從對照頁走回來（圖已經載過）的不等。
 *
 * isSelfLoading → 展示區自己會等圖
 * onReady → 圖到齊時通知，沒有等就不通知
 */
const useStageImages = ({ isSelfLoading, onReady }: StageImagesOptions) => {
  /** 展示區 */
  const stageRef = useRef<HTMLDivElement>(null)
  /** 還在等圖 */
  const [isWaiting, setIsWaiting] = useState(
    () => !isSelfLoading && !isPageMorphingBack(),
  )

  /** 圖到齊 → 拿掉佔位、通知卡片 */
  const handleReady = useMemoizedFn(() => {
    setIsWaiting(false)
    onReady?.()
  })

  // 快捲到 → 載圖 → 到齊才顯示
  useEffect(() => {
    if (!isWaiting) return
    const phone =
      stageRef.current?.querySelector<HTMLElement>(`[data-morph="card"]`)
    if (!phone) return
    /** 卡片已經離開畫面 */
    let isLeft = false
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        void loadCompareImages(phone).then(() => {
          if (!isLeft) handleReady()
        })
      },
      { rootMargin: STAGE_IMAGES_MARGIN },
    )
    observer.observe(phone)
    return () => {
      isLeft = true
      observer.disconnect()
    }
  }, [isWaiting, handleReady])

  return { stageRef, isWaiting }
}

export default useStageImages
