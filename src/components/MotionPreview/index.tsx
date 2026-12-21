import Timeline from "./components/Timeline"
import TunePanel from "./components/TunePanel"
import {
  formatPreviewTimeTable,
  getPreviewStageScale,
  getPreviewTimelineLeft,
  parsePreviewConfigText,
  PREVIEW_INTRO_GROUP,
  PREVIEW_RATE_OPTIONS,
  writePreviewValue,
} from "./constants"
import {
  createPreviewEngine,
  type PreviewEngine,
  waitForPreviewAssets,
} from "./engine"
import styles from "./index.module.scss"
import type {
  PreviewBuild,
  PreviewControl,
  PreviewControlGroup,
  PreviewTrack,
} from "./types"
import MotionButton from "@/components/MotionButton"
import {
  SHELL_ENTER_LEFT,
  SHELL_ENTER_MAIN,
  SHELL_ENTER_RIGHT,
} from "@/constant/shellMotion"
import { useEventListener, useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { motion } from "framer-motion"
import {
  type ExoticComponent,
  type Ref,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"

export type {
  PreviewBuild,
  PreviewBuildContext,
  PreviewControl,
  PreviewControlGroup,
  PreviewFrameSync,
  PreviewSegment,
  PreviewTrack,
} from "./types"
export { formatPreviewSeconds, PREVIEW_INTRO_GROUP } from "./constants"

type MotionPreviewProps<Config extends object> = {
  /** 頁名 */
  title: string
  /** 被展示的畫面，根元素要接 ref */
  Scene: ExoticComponent<{ ref?: Ref<HTMLDivElement> }>
  /** 畫面的設計稿寬度（px） */
  stageWidth: number
  /** 畫面的設計稿高度（px） */
  stageHeight: number
  /** 參數預設值 */
  defaultConfig: Config
  /** 各組循環一開始開或關 */
  defaultEnabled: Record<string, boolean>
  /** 參數卡，一張卡一組動效 */
  controlGroups: PreviewControlGroup[]
  /** 循環動效有哪幾組，照這個順序建立 */
  loopGroups: string[]
  /** 時間軸畫出來的長度（ms） */
  windowMs: number
  /** 建立某一組動效的所有動畫 */
  build: PreviewBuild<Config>
  /** 由參數算出時間軸的軌道 */
  buildTracks: (config: Config, withIntro: boolean) => PreviewTrack[]
  /** 進場播完的時刻（ms） */
  getIntroEnd: (config: Config) => number
}

/**
 * 整頁動效預覽：時間軸卡 → 畫面卡 → 參數側邊欄。
 * 頁面只要給畫面、動畫怎麼建立、參數與時間軸的定義；播放、拖動、調參、貼上參數都在這裡
 */
const MotionPreview = <Config extends object>({
  title,
  Scene,
  stageWidth,
  stageHeight,
  defaultConfig,
  defaultEnabled,
  controlGroups,
  loopGroups,
  windowMs,
  build,
  buildTracks,
  getIntroEnd,
}: MotionPreviewProps<Config>) => {
  /** 系統開了「減少動態效果」→ 不播進場，一開始停在第一幀 */
  const [reducedMotion] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  )
  /** 目前的參數 */
  const [config, setConfig] = useState(() => structuredClone(defaultConfig))
  /** 各組循環開或關 */
  const [enabled, setEnabled] = useState(defaultEnabled)
  /** 播放中 */
  const [playing, setPlaying] = useState(!reducedMotion)
  /** 播放倍率 */
  const [rate, setRate] = useState(1)
  /** 畫面的縮放比例 */
  const [scale, setScale] = useState(() => getPreviewStageScale(stageHeight))
  /** 圖片與字體就緒，動畫已起跑 */
  const [ready, setReady] = useState(false)
  /** 場景根元素 */
  const stageRef = useRef<HTMLDivElement>(null)
  /** 播放控制 */
  const engineRef = useRef<PreviewEngine<Config> | null>(null)
  /** 目前秒數 */
  const clockRef = useRef<HTMLSpanElement>(null)
  /** 時間軸播放頭 */
  const headRef = useRef<HTMLSpanElement>(null)
  /** 進場的滑桿動過，放手時要重播 */
  const introDirtyRef = useRef(false)

  /** 要不要播進場 */
  const withIntro = !reducedMotion
  /** 進場結束的時刻，不播進場時沒有 */
  const introEnd = withIntro ? getIntroEnd(config) : undefined
  /** 時間軸軌道 */
  const tracks = useMemo(
    () => buildTracks(config, withIntro),
    [buildTracks, config, withIntro],
  )
  /** 時間表文字 */
  const timeTable = useMemo(
    () => formatPreviewTimeTable(tracks, introEnd),
    [tracks, introEnd],
  )

  /** 畫面時刻變了 → 更新秒數與播放頭 */
  const handleTime = useMemoizedFn((ms: number) => {
    if (clockRef.current)
      clockRef.current.textContent = `${(ms / 1000).toFixed(2)} s`
    if (headRef.current)
      headRef.current.style.left = getPreviewTimelineLeft(ms, windowMs)
  })
  /** 建立某一組動效，交給播放控制呼叫 */
  const handleBuild = useMemoizedFn(build)

  // 進頁：等圖片與字體就緒 → 建立所有動畫並起跑；離開時全部取消
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const engine = createPreviewEngine<Config>(stage, {
      config: defaultConfig,
      enabled: defaultEnabled,
      withIntro: !reducedMotion,
      playing: !reducedMotion,
      loopGroups,
      build: handleBuild,
      onTime: handleTime,
    })
    engineRef.current = engine
    let cancelled = false
    void waitForPreviewAssets(stage).then(() => {
      if (cancelled) return
      engine.restartAll()
      engine.setPlaying(!reducedMotion)
      setReady(true)
    })
    return () => {
      cancelled = true
      engine.destroy()
      engineRef.current = null
    }
  }, [
    reducedMotion,
    defaultConfig,
    defaultEnabled,
    loopGroups,
    handleBuild,
    handleTime,
  ])

  /** 點播放或暫停 */
  const handlePlay = useMemoizedFn(() => {
    setPlaying(!playing)
    engineRef.current?.setPlaying(!playing)
  })
  /** 點從頭 → 全部重播 */
  const handleReplay = useMemoizedFn(() => {
    setPlaying(true)
    engineRef.current?.replay()
  })
  /** 點倍率 */
  const handleRate = useMemoizedFn((value: number) => {
    setRate(value)
    engineRef.current?.setRate(value)
  })
  /** 在時間軸上拖動 → 暫停 → 跳到那一刻 */
  const handleScrub = useMemoizedFn((ms: number) => {
    if (playing) {
      setPlaying(false)
      engineRef.current?.setPlaying(false)
    }
    engineRef.current?.seek(ms)
  })
  /** 拖滑桿 → 改參數；循環動效邊拖邊看，進場要整段重播所以等放手 */
  const handleSlide = useMemoizedFn(
    (group: string, control: PreviewControl, value: number) => {
      const next = writePreviewValue(config, control, value)
      setConfig(next)
      engineRef.current?.setConfig(next)
      if (group === PREVIEW_INTRO_GROUP) {
        introDirtyRef.current = true
        return
      }
      engineRef.current?.restartGroup(group)
    },
  )
  /** 滑桿放手 → 進場的值動過就重播 */
  const handleSlideEnd = useMemoizedFn(() => {
    if (!introDirtyRef.current) return
    introDirtyRef.current = false
    handleReplay()
  })
  /** 點開關 → 開或關一組循環 */
  const handleToggle = useMemoizedFn((group: string) => {
    const next = { ...enabled, [group]: !enabled[group] }
    setEnabled(next)
    engineRef.current?.setEnabled(next)
    engineRef.current?.restartGroup(group)
  })
  /** 整份參數換掉 → 重播 */
  const applyConfig = useMemoizedFn((next: Config) => {
    setConfig(next)
    engineRef.current?.setConfig(next)
    handleReplay()
  })
  /** 貼上文字 → 套用認得的參數 → 回傳套用了幾項 */
  const handlePaste = useMemoizedFn((text: string) => {
    const parsed = parsePreviewConfigText(controlGroups, config, text)
    if (parsed.applied) applyConfig(parsed.config)
    return parsed.applied
  })
  /** 點重置 → 參數回到預設 */
  const handleReset = useMemoizedFn(() =>
    applyConfig(structuredClone(defaultConfig)),
  )

  // 視窗大小變了 → 畫面重新縮放
  useEventListener("resize", () => setScale(getPreviewStageScale(stageHeight)))
  // 空白鍵播放或暫停，焦點在輸入格與按鈕上時不攔
  useEventListener("keydown", (event: KeyboardEvent) => {
    const target = event.target
    if (event.code !== "Space") return
    if (
      target instanceof HTMLElement &&
      /INPUT|TEXTAREA|BUTTON/.test(target.tagName)
    )
      return
    event.preventDefault()
    handlePlay()
  })

  return (
    <div className={styles.motionPreview}>
      {/* 時間軸卡：卡頭 → 播放列 → 時間軸 */}
      <motion.section
        className="motionPreview-card motionPreview-card--side"
        {...SHELL_ENTER_LEFT}
      >
        <header className="motionPreview-cardHead">
          <h2 className="motionPreview-cardName">時間軸</h2>
          <span className="motionPreview-cardMeta">
            按住拖動看任意一刻 · 空白鍵播放 / 暫停
          </span>
        </header>
        <div className="motionPreview-panel">
          {reducedMotion && (
            <p className="motionPreview-hint">
              系統已開啟「減少動態效果」，不播進場，動效預設停在第一幀。點「播放」可手動查看。
            </p>
          )}

          {/* 播放列：播放 & 從頭 → 目前秒數 → 倍率 */}
          <div className="motionPreview-transport">
            <MotionButton
              className="motionPreview-btn motionPreview-btn--main"
              onClick={handlePlay}
            >
              {playing ? "暫停" : "播放"}
            </MotionButton>
            <MotionButton className="motionPreview-btn" onClick={handleReplay}>
              從頭
            </MotionButton>
            <span ref={clockRef} className="motionPreview-clock">
              0.00 s
            </span>
            <div className="motionPreview-rates">
              {PREVIEW_RATE_OPTIONS.map((option) => (
                <MotionButton
                  key={option.value}
                  className={clsx(
                    "motionPreview-rate",
                    option.value === rate && "motionPreview-rate--active",
                  )}
                  onClick={() => handleRate(option.value)}
                >
                  {option.label}
                </MotionButton>
              ))}
            </div>
          </div>

          <Timeline
            tracks={tracks}
            enabled={enabled}
            windowMs={windowMs}
            introEnd={introEnd}
            headRef={headRef}
            onScrub={handleScrub}
          />
        </div>
      </motion.section>

      {/* 畫面卡：卡頭 → 畫面，等比縮放到放得下 */}
      <motion.main className="motionPreview-card" {...SHELL_ENTER_MAIN}>
        <header className="motionPreview-cardHead">
          <h1 className="motionPreview-cardName">{title}</h1>
          <span className="motionPreview-cardMeta">
            {stageWidth} × {stageHeight} · 縮放 {Math.round(scale * 100)}%
          </span>
        </header>
        <div
          className="motionPreview-phone"
          style={{ width: stageWidth * scale, height: stageHeight * scale }}
        >
          <div
            className={clsx(
              "motionPreview-stage",
              ready && "motionPreview-stage--ready",
            )}
            style={{ transform: `scale(${scale})` }}
          >
            <Scene ref={stageRef} />
          </div>
        </div>
      </motion.main>

      {/* 側邊欄：參數面板 */}
      <motion.aside className="motionPreview-sidebar" {...SHELL_ENTER_RIGHT}>
        <div className="motionPreview-sidebarScroll">
          <TunePanel
            groups={controlGroups}
            config={config}
            defaultConfig={defaultConfig}
            enabled={enabled}
            timeTable={timeTable}
            onSlide={handleSlide}
            onSlideEnd={handleSlideEnd}
            onToggle={handleToggle}
            onPaste={handlePaste}
            onReset={handleReset}
          />
        </div>
      </motion.aside>
    </div>
  )
}

export default MotionPreview
