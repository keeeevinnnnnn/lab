import { getMysteryBoxIntroEnd } from "./animations"
import Scene from "./components/Scene"
import Timeline from "./components/Timeline"
import TunePanel from "./components/TunePanel"
import {
  getMysteryBoxStageScale,
  getMysteryBoxTimelineLeft,
  MYSTERY_BOX_DEFAULT_CONFIG,
  MYSTERY_BOX_DEFAULT_ENABLED,
  MYSTERY_BOX_RATE_OPTIONS,
  MYSTERY_BOX_STAGE_HEIGHT,
  MYSTERY_BOX_STAGE_WIDTH,
  writeMysteryBoxValue,
} from "./constants"
import {
  createMysteryBoxEngine,
  type MysteryBoxEngine,
  waitForMysteryBoxAssets,
} from "./engine"
import styles from "./index.module.scss"
import { buildMysteryBoxTracks, formatMysteryBoxTimeTable } from "./timeline"
import type {
  MysteryBoxConfig,
  MysteryBoxControl,
  MysteryBoxControlGroup,
  MysteryBoxGroup,
} from "./types"
import MotionButton from "@/components/MotionButton"
import { useEventListener, useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { useEffect, useMemo, useRef, useState } from "react"

/** MysteryBox 動效預覽：播放列 & 時間軸 → 手機畫面 → 參數面板 */
const MysteryBox = () => {
  /** 系統開了「減少動態效果」→ 不播進場，一開始停在第一幀 */
  const [reducedMotion] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  )
  /** 目前的參數 */
  const [config, setConfig] = useState(() =>
    structuredClone(MYSTERY_BOX_DEFAULT_CONFIG),
  )
  /** 四組循環各自開或關 */
  const [enabled, setEnabled] = useState(MYSTERY_BOX_DEFAULT_ENABLED)
  /** 播放中 */
  const [playing, setPlaying] = useState(!reducedMotion)
  /** 播放倍率 */
  const [rate, setRate] = useState(1)
  /** 手機畫面的縮放比例 */
  const [scale, setScale] = useState(getMysteryBoxStageScale)
  /** 圖片與字體就緒，動畫已起跑 */
  const [ready, setReady] = useState(false)
  /** 場景根元素 */
  const stageRef = useRef<HTMLDivElement>(null)
  /** 播放控制 */
  const engineRef = useRef<MysteryBoxEngine | null>(null)
  /** 目前秒數 */
  const clockRef = useRef<HTMLSpanElement>(null)
  /** 時間軸播放頭 */
  const headRef = useRef<HTMLSpanElement>(null)
  /** 進場的滑桿動過，放手時要重播 */
  const introDirtyRef = useRef(false)

  /** 要不要播進場 */
  const withIntro = !reducedMotion
  /** 時間軸軌道 */
  const tracks = useMemo(
    () => buildMysteryBoxTracks(config, withIntro),
    [config, withIntro],
  )
  /** 時間表文字 */
  const timeTable = useMemo(
    () => formatMysteryBoxTimeTable(tracks, config, withIntro),
    [tracks, config, withIntro],
  )

  /** 畫面時刻變了 → 更新秒數與播放頭 */
  const handleTime = useMemoizedFn((ms: number) => {
    if (clockRef.current)
      clockRef.current.textContent = `${(ms / 1000).toFixed(2)} s`
    if (headRef.current)
      headRef.current.style.left = getMysteryBoxTimelineLeft(ms)
  })

  // 進頁：等圖片與字體就緒 → 建立所有動畫並起跑；離開時全部取消
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const engine = createMysteryBoxEngine(stage, {
      config: MYSTERY_BOX_DEFAULT_CONFIG,
      enabled: MYSTERY_BOX_DEFAULT_ENABLED,
      withIntro: !reducedMotion,
      playing: !reducedMotion,
      onTime: handleTime,
    })
    engineRef.current = engine
    let cancelled = false
    void waitForMysteryBoxAssets(stage).then(() => {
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
  }, [reducedMotion, handleTime])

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
    (
      group: MysteryBoxControlGroup["value"],
      control: MysteryBoxControl,
      value: number,
    ) => {
      const next = writeMysteryBoxValue(config, control, value)
      setConfig(next)
      engineRef.current?.setConfig(next)
      if (group === "intro") {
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
  const handleToggle = useMemoizedFn((group: MysteryBoxGroup) => {
    const next = { ...enabled, [group]: !enabled[group] }
    setEnabled(next)
    engineRef.current?.setEnabled(next)
    engineRef.current?.restartGroup(group)
  })
  /** 貼上參數或重置 → 整份參數換掉 → 重播 */
  const handleApplyConfig = useMemoizedFn((next: MysteryBoxConfig) => {
    setConfig(next)
    engineRef.current?.setConfig(next)
    handleReplay()
  })

  // 視窗大小變了 → 手機畫面重新縮放
  useEventListener("resize", () => setScale(getMysteryBoxStageScale()))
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
    <div className={styles.mysteryBox}>
      {/* 播放區：標題 → 播放列 → 時間軸 */}
      <section className="mysteryBox-col mysteryBox-col--play">
        <div className="mysteryBox-colInner">
          <h1 className="mysteryBox-title">MysteryBox 动效预览</h1>
          <p className="mysteryBox-sub">
            在时间轴上按住拖动，看任意一刻。空格键播放 / 暂停。
          </p>
          {reducedMotion && (
            <p className="mysteryBox-hint">
              系统已开启「减少动态效果」，不播进场，动效默认停在第一帧。点「播放」可手动查看。
            </p>
          )}

          {/* 播放列：播放 & 從頭 → 目前秒數 → 倍率 */}
          <div className="mysteryBox-transport">
            <MotionButton
              className="mysteryBox-btn mysteryBox-btn--main"
              onClick={handlePlay}
            >
              {playing ? "暂停" : "播放"}
            </MotionButton>
            <MotionButton className="mysteryBox-btn" onClick={handleReplay}>
              从头
            </MotionButton>
            <span ref={clockRef} className="mysteryBox-clock">
              0.00 s
            </span>
            <div className="mysteryBox-rates">
              {MYSTERY_BOX_RATE_OPTIONS.map((option) => (
                <MotionButton
                  key={option.value}
                  className={clsx(
                    "mysteryBox-rate",
                    option.value === rate && "mysteryBox-rate--active",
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
            introEnd={withIntro ? getMysteryBoxIntroEnd(config) : undefined}
            headRef={headRef}
            onScrub={handleScrub}
          />
        </div>
      </section>

      {/* 手機畫面：等比縮放到放得下 */}
      <main className="mysteryBox-stageArea">
        <div
          className="mysteryBox-phone"
          style={{
            width: MYSTERY_BOX_STAGE_WIDTH * scale,
            height: MYSTERY_BOX_STAGE_HEIGHT * scale,
          }}
        >
          <div
            className={clsx(
              "mysteryBox-stage",
              ready && "mysteryBox-stage--ready",
            )}
            style={{ transform: `scale(${scale})` }}
          >
            <Scene ref={stageRef} />
          </div>
        </div>
      </main>

      {/* 參數區 */}
      <section className="mysteryBox-col mysteryBox-col--tune">
        <div className="mysteryBox-colInner">
          <TunePanel
            config={config}
            enabled={enabled}
            timeTable={timeTable}
            onSlide={handleSlide}
            onSlideEnd={handleSlideEnd}
            onToggle={handleToggle}
            onApplyConfig={handleApplyConfig}
          />
        </div>
      </section>
    </div>
  )
}

export default MysteryBox
