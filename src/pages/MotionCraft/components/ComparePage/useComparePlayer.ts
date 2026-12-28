import { finishPageMorph, waitPageMorph } from "../../pageMorph"
import { COMPARE_REWIND } from "./animations"
import {
  COMPARE_GRID,
  COMPARE_HOLD_MS,
  COMPARE_OPEN_MS,
  COMPARE_PHONE,
  findCompareScene,
  isStillPreferred,
  loadCompareImages,
  waitCompare,
} from "./constants"
import type { CompareConfig, ComparePageProps } from "./types"
import {
  createPreviewEngine,
  type PreviewEngine,
} from "@/components/MotionPreview/engine"
import type { PreviewBuildContext } from "@/components/MotionPreview/types"
import { useMemoizedFn, useMount, useUnmount, useUpdateEffect } from "ahooks"
import { animate, type AnimationPlaybackControls } from "framer-motion"
import { useRef, useState } from "react"

type ComparePlayerOptions = Pick<ComparePageProps, "ways" | "build"> & {
  /** 目前看哪一種做法、什麼條件 */
  config: CompareConfig
  /** 最慢的那一種播完要多久（ms） */
  totalMs: number
  /** 最看得出差別的那一刻（ms） */
  poseMs: number
  /** 停在哪一刻（ms），不給就自動播一次 */
  startMs?: number
}

/**
 * 對照頁的播放：大手機與每一格小的共用同一個時刻。
 *
 * 要接上的元素：
 * - rootRef → 頁根，裡面每個畫面的外框寫 data-scene
 * - timeRef → 目前毫秒數的字
 * - trackRef → 拖桿，走到哪裡寫在它的 --now（0 到 1）
 * - headRef → 拖把
 */
const useComparePlayer = ({
  ways,
  build,
  config,
  totalMs,
  poseMs,
  startMs,
}: ComparePlayerOptions) => {
  /** 播放中 */
  const [isPlaying, setIsPlaying] = useState(false)
  /** 有人停在中間某一刻；播完、自動退回來的不算 */
  const [isHeld, setIsHeld] = useState(false)
  /** 開頁自動播完、也退回來了，中途沒有人動手 */
  const [isIntroOver, setIsIntroOver] = useState(false)
  /** 頁根 */
  const rootRef = useRef<HTMLDivElement>(null)
  /** 目前毫秒數的字 */
  const timeRef = useRef<HTMLSpanElement>(null)
  /** 拖桿 */
  const trackRef = useRef<HTMLDivElement>(null)
  /** 拖把 */
  const headRef = useRef<HTMLSpanElement>(null)
  /** 播放控制 */
  const engineRef = useRef<PreviewEngine<CompareConfig> | null>(null)
  /** 播完後正在退回的那一段 */
  const rewindRef = useRef<AnimationPlaybackControls>()
  /** 目前毫秒數 */
  const nowRef = useRef(0)
  /** 再按播放要從頭：播完了，或播完已經退回來 */
  const isOverRef = useRef(false)
  /** 時刻正在自己往前走，拖動時不是 */
  const isRunningRef = useRef(false)
  /** 有人動手幾次了，離開這一頁也算一次；0 就是開頁到現在都沒有人動過 */
  const turnRef = useRef(0)

  /** 停住 */
  const stop = useMemoizedFn(() => {
    isRunningRef.current = false
    setIsPlaying(false)
    engineRef.current?.setPlaying(false)
  })
  /** 開始走：從頭，或從目前這一刻接著 */
  const run = useMemoizedFn((isFromStart: boolean) => {
    isRunningRef.current = true
    setIsPlaying(true)
    setIsHeld(false)
    if (isFromStart) engineRef.current?.replay()
    else engineRef.current?.setPlaying(true)
  })
  /** 擺成某一刻的樣子，再按播放一樣從頭 */
  const showPose = useMemoizedFn((ms: number) => {
    engineRef.current?.seek(ms)
    isOverRef.current = true
  })
  /** 播完停一下 → 退回最看得出差別的那一刻；中途有人動手就留在原地 */
  const settle = useMemoizedFn(async () => {
    const turn = turnRef.current
    await waitCompare(COMPARE_HOLD_MS)
    if (turn !== turnRef.current) return
    rewindRef.current = animate(nowRef.current, poseMs, {
      ...COMPARE_REWIND,
      onUpdate: showPose,
      onComplete: () => {
        if (!turn) setIsIntroOver(true)
      },
    })
  })
  /** 時刻變了 → 更新字與拖桿；最慢的也播完就停，拖到底的留在那裡 */
  const handleTime = useMemoizedFn((ms: number) => {
    const now = Math.min(ms, totalMs)
    const text = String(Math.round(now))
    nowRef.current = now
    isOverRef.current = ms >= totalMs
    if (timeRef.current) timeRef.current.textContent = text
    if (headRef.current) headRef.current.ariaValueNow = text
    trackRef.current?.style.setProperty("--now", String(now / totalMs))
    if (!isOverRef.current || !isRunningRef.current) return
    stop()
    settle()
  })
  /** 建立一組畫面的動畫：大手機播選中的那一種，小格各播各的 */
  const handleBuild = useMemoizedFn(
    (
      group: string,
      { stage, config, track }: PreviewBuildContext<CompareConfig>,
    ) => {
      const scenes =
        group === COMPARE_PHONE
          ? [{ name: COMPARE_PHONE, way: config.way }]
          : ways.map(({ value }) => ({ name: value, way: value }))
      scenes.forEach(({ name, way }) => {
        const scene = findCompareScene(stage, name)
        if (!scene) return
        build({
          stage: scene,
          way,
          ask: config.ask,
          track: (animation) => track(group, animation),
        })
      })
    },
  )
  /** 有人動手 → 自動播、自動退回的那一段到此為止 */
  const takeOver = useMemoizedFn(() => {
    turnRef.current += 1
    rewindRef.current?.stop()
  })
  /** 開頁先等一下 → 自動播一次；已經有人動手就不播 */
  const playIntro = useMemoizedFn(async () => {
    await waitCompare(COMPARE_OPEN_MS)
    if (!turnRef.current) run(true)
  })
  /** 按了重播 */
  const replay = useMemoizedFn(() => {
    takeOver()
    run(true)
  })
  /** 換了做法或條件 → 從頭播；系統要求減少動態就直接擺成最看得出差別的樣子 */
  const restart = useMemoizedFn(() => {
    if (!isStillPreferred()) return replay()
    takeOver()
    stop()
    engineRef.current?.restartAll()
    showPose(poseMs)
  })
  /** 停在某一刻 */
  const seek = useMemoizedFn((ms: number) => {
    takeOver()
    stop()
    setIsHeld(ms > 0 && ms < totalMs)
    engineRef.current?.seek(Math.min(Math.max(ms, 0), totalMs))
  })
  /** 播放或暫停；已經播完就從頭 */
  const togglePlay = useMemoizedFn(() => {
    // 畫面照數字顯示的那一刻擺好，不多走一格
    if (isPlaying) return seek(nowRef.current)
    if (isOverRef.current) return replay()
    takeOver()
    run(false)
  })
  /** 往前或往後走一點 */
  const step = useMemoizedFn((ms: number) => seek(nowRef.current + ms))
  /** 換速度 */
  const changeRate = useMemoizedFn((rate: number) => {
    takeOver()
    engineRef.current?.setRate(rate)
  })

  // 進頁：先擺成第一幀 → 圖載好、換頁過場也播完 → 自動播一次
  useMount(async () => {
    const root = rootRef.current
    if (!root) return
    engineRef.current = createPreviewEngine<CompareConfig>(root, {
      config,
      enabled: { [COMPARE_PHONE]: true, [COMPARE_GRID]: true },
      withIntro: false,
      playing: false,
      loopGroups: [COMPARE_PHONE, COMPARE_GRID],
      build: handleBuild,
      onTime: handleTime,
    })
    engineRef.current.restartAll()

    // 連結指定了時刻 → 停在那裡；系統要求減少動態 → 直接擺成最看得出差別的樣子
    const isStill = isStillPreferred()
    if (startMs !== undefined) seek(startMs)
    else if (isStill) showPose(poseMs)

    const phone = findCompareScene(root, COMPARE_PHONE)
    if (phone) await loadCompareImages(phone)
    finishPageMorph()
    await waitPageMorph()
    if (startMs === undefined && !isStill) playIntro()
  })
  // 離開：全部取消
  useUnmount(() => {
    takeOver()
    engineRef.current?.destroy()
    engineRef.current = null
  })
  // 換做法 → 只換大手機：播到一半或停在中間就留在同一刻，還沒開始或播完了就從頭播
  useUpdateEffect(() => {
    engineRef.current?.setConfig(config)
    if (isOverRef.current || !nowRef.current) return restart()
    takeOver()
    engineRef.current?.restartGroup(COMPARE_PHONE)
  }, [config.way])
  // 換條件 → 每一種的時間都不一樣了，從頭播
  useUpdateEffect(() => {
    engineRef.current?.setConfig(config)
    restart()
  }, [config.ask])
  // 同一頁貼上另一個時刻的連結 → 停到那一刻
  useUpdateEffect(() => {
    if (startMs !== undefined) seek(startMs)
  }, [startMs])

  return {
    isPlaying,
    isHeld,
    isIntroOver,
    rootRef,
    timeRef,
    trackRef,
    headRef,
    /** 目前毫秒數，要用的那一刻才讀 */
    nowRef,
    replay,
    togglePlay,
    seek,
    step,
    changeRate,
  }
}

export default useComparePlayer
