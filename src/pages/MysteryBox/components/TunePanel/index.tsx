import {
  formatMysteryBoxConfigText,
  formatMysteryBoxValue,
  getMysteryBoxFillStyle,
  getMysteryBoxPasteHint,
  MYSTERY_BOX_CONTROL_GROUPS,
  MYSTERY_BOX_DEFAULT_CONFIG,
  parseMysteryBoxConfigText,
  readMysteryBoxValue,
} from "../../constants"
import type {
  MysteryBoxConfig,
  MysteryBoxControl,
  MysteryBoxControlGroup,
  MysteryBoxGroup,
} from "../../types"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn, useTimeout } from "ahooks"
import clsx from "clsx"
import { type ChangeEvent, memo, useState } from "react"

type CopyButtonProps = {
  /** 按鈕文字 */
  label: string
  /** 自定義 className */
  className?: string
  /** 點擊當下取要複製的文字 */
  getText: () => string
}

type TunePanelProps = {
  /** 目前的參數 */
  config: MysteryBoxConfig
  /** 四組循環各自開或關 */
  enabled: Record<MysteryBoxGroup, boolean>
  /** 時間表文字 */
  timeTable: string
  /** 拖滑桿 → 改一個值 */
  onSlide: (
    group: MysteryBoxControlGroup["value"],
    control: MysteryBoxControl,
    value: number,
  ) => void
  /** 滑桿放手 */
  onSlideEnd: (group: MysteryBoxControlGroup["value"]) => void
  /** 點開關 → 開或關一組循環 */
  onToggle: (group: MysteryBoxGroup) => void
  /** 貼上參數或重置 → 整份參數換掉 */
  onApplyConfig: (config: MysteryBoxConfig) => void
}

/** 複製按鈕：點擊後短暫顯示結果 */
const CopyButton = memo(({ label, className, getText }: CopyButtonProps) => {
  /** 複製結果，空字串是還沒按或已還原 */
  const [result, setResult] = useState("")

  useTimeout(() => setResult(""), result ? 1500 : undefined)

  /** 點擊 → 寫進剪貼簿 → 顯示結果 */
  const handleCopy = useMemoizedFn(async () => {
    try {
      await navigator.clipboard.writeText(getText())
      setResult("已複製")
    } catch {
      setResult("複製失敗")
    }
  })

  return (
    <MotionButton className={className} onClick={handleCopy}>
      {result || label}
    </MotionButton>
  )
})

/** 參數面板：貼上參數 → 五張參數卡 → 時間表 */
const TunePanel = memo(
  ({
    config,
    enabled,
    timeTable,
    onSlide,
    onSlideEnd,
    onToggle,
    onApplyConfig,
  }: TunePanelProps) => {
    /** 貼上那格的文字 */
    const [pasted, setPasted] = useState("")
    /** 貼上後套用了幾項，null 是還沒貼 */
    const [applied, setApplied] = useState<number | null>(null)

    /** 貼上那格下方的提示 */
    const pasteHint = getMysteryBoxPasteHint(applied)

    /** 貼上文字 → 讀出參數 → 有認到才套用 */
    const handlePaste = useMemoizedFn(
      (event: ChangeEvent<HTMLTextAreaElement>) => {
        const text = event.target.value
        setPasted(text)
        if (!text.trim()) return setApplied(null)
        const parsed = parseMysteryBoxConfigText(config, text)
        setApplied(parsed.applied)
        if (parsed.applied) onApplyConfig(parsed.config)
      },
    )
    /** 點重置 → 清掉貼上的文字 → 參數回到預設 */
    const handleReset = useMemoizedFn(() => {
      setPasted("")
      setApplied(null)
      onApplyConfig(structuredClone(MYSTERY_BOX_DEFAULT_CONFIG))
    })
    const getConfigText = useMemoizedFn(() =>
      formatMysteryBoxConfigText(config),
    )
    const getTimeTable = useMemoizedFn(() => timeTable)

    return (
      <div className={styles.tunePanel}>
        {/* 貼上參數：輸入格 → 提示 → 複製 & 重置 */}
        <textarea
          className="tunePanel-paste"
          rows={2}
          spellCheck={false}
          placeholder="把複製的參數貼到這裡，自動套用"
          value={pasted}
          onChange={handlePaste}
        />
        <p
          className={clsx(
            "tunePanel-pasteHint",
            applied !== null &&
              `tunePanel-pasteHint--${applied ? "ok" : "bad"}`,
          )}
        >
          {pasteHint}
        </p>
        <div className="tunePanel-tools">
          <CopyButton
            className="tunePanel-btn"
            label="複製參數"
            getText={getConfigText}
          />
          <MotionButton className="tunePanel-btn" onClick={handleReset}>
            重置參數
          </MotionButton>
        </div>

        {/* 參數卡：標題 & 開關 → 說明 → 滑桿 */}
        {MYSTERY_BOX_CONTROL_GROUPS.map((group) => {
          const loopGroup = group.value === "intro" ? null : group.value
          const isOff = !!loopGroup && !enabled[loopGroup]
          return (
            <section
              key={group.value}
              className={clsx("tunePanel-card", isOff && "tunePanel-card--off")}
            >
              <header className="tunePanel-cardHead">
                <h3 className="tunePanel-cardTitle">{group.title}</h3>
                {loopGroup && (
                  <button
                    type="button"
                    className="tunePanel-switch"
                    role="switch"
                    aria-checked={!isOff}
                    aria-label="開關"
                    onClick={() => onToggle(loopGroup)}
                  />
                )}
              </header>
              <p className="tunePanel-cardDesc">{group.desc}</p>
              <div className="tunePanel-controls">
                {group.controls.map((control) => {
                  const value = readMysteryBoxValue(config, control)
                  const isChanged =
                    value !==
                    readMysteryBoxValue(MYSTERY_BOX_DEFAULT_CONFIG, control)
                  return (
                    <label key={control.path} className="tunePanel-control">
                      <span>{control.label}</span>
                      <input
                        className="tunePanel-slider"
                        type="range"
                        min={control.min}
                        max={control.max}
                        step={control.step}
                        value={value}
                        style={getMysteryBoxFillStyle(value, control)}
                        onChange={(event) =>
                          onSlide(
                            group.value,
                            control,
                            Number(event.target.value),
                          )
                        }
                        onPointerUp={() => onSlideEnd(group.value)}
                        onKeyUp={() => onSlideEnd(group.value)}
                      />
                      <output
                        className={clsx(
                          "tunePanel-value",
                          isChanged && "tunePanel-value--changed",
                        )}
                      >
                        {formatMysteryBoxValue(value, control.unit)}
                      </output>
                    </label>
                  )
                })}
              </div>
            </section>
          )
        })}

        {/* 時間表 */}
        <section className="tunePanel-card">
          <header className="tunePanel-cardHead">
            <h3 className="tunePanel-cardTitle">時間表</h3>
            <CopyButton
              className="tunePanel-btn tunePanel-btn--small"
              label="複製時間表"
              getText={getTimeTable}
            />
          </header>
          <pre className="tunePanel-table">{timeTable}</pre>
        </section>

        <p className="tunePanel-note">
          所有動效只動 transform 與
          opacity，以關鍵影格交給瀏覽器播放。時間軸只是讀取並設定播放進度，不參與每一幀的計算。
        </p>
      </div>
    )
  },
)

export default TunePanel
