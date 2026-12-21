import {
  formatPreviewConfigText,
  formatPreviewValue,
  getPreviewFillStyle,
  getPreviewPasteHint,
  PREVIEW_INTRO_GROUP,
  readPreviewValue,
} from "../../constants"
import type { PreviewControl, PreviewControlGroup } from "../../types"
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
  /** 參數卡，一張卡一組動效 */
  groups: PreviewControlGroup[]
  /** 目前的參數 */
  config: object
  /** 預設的參數，讀數跟它不同時變黑 */
  defaultConfig: object
  /** 各組循環開或關 */
  enabled: Record<string, boolean>
  /** 時間表文字 */
  timeTable: string
  /** 拖滑桿 → 改一個值 */
  onSlide: (group: string, control: PreviewControl, value: number) => void
  /** 滑桿放手 */
  onSlideEnd: () => void
  /** 點開關 → 開或關一組循環 */
  onToggle: (group: string) => void
  /** 貼上文字 → 套用認得的參數 → 回傳套用了幾項 */
  onPaste: (text: string) => number
  /** 點重置 → 參數回到預設 */
  onReset: () => void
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

/** 參數面板：貼上參數 → 參數卡 → 時間表 */
const TunePanel = memo(
  ({
    groups,
    config,
    defaultConfig,
    enabled,
    timeTable,
    onSlide,
    onSlideEnd,
    onToggle,
    onPaste,
    onReset,
  }: TunePanelProps) => {
    /** 貼上那格的文字 */
    const [pasted, setPasted] = useState("")
    /** 貼上後套用了幾項，null 是還沒貼 */
    const [applied, setApplied] = useState<number | null>(null)

    /** 貼上那格下方的提示 */
    const pasteHint = getPreviewPasteHint(applied)

    /** 貼上文字 → 套用認得的參數 */
    const handlePaste = useMemoizedFn(
      (event: ChangeEvent<HTMLTextAreaElement>) => {
        const text = event.target.value
        setPasted(text)
        if (!text.trim()) return setApplied(null)
        setApplied(onPaste(text))
      },
    )
    /** 點重置 → 清掉貼上的文字 → 參數回到預設 */
    const handleReset = useMemoizedFn(() => {
      setPasted("")
      setApplied(null)
      onReset()
    })
    const getConfigText = useMemoizedFn(() =>
      formatPreviewConfigText(groups, config),
    )
    const getTimeTable = useMemoizedFn(() => timeTable)

    return (
      <div className={styles.tunePanel}>
        {/* 欄頭：名稱 & 小字 → 貼上參數（輸入格 → 提示 → 複製 & 重置） */}
        <div className="tunePanel-top">
          <h2 className="tunePanel-title">參數</h2>
          <span className="tunePanel-sub">循環邊拖邊看 · 進場放手後重播</span>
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
        </div>

        {/* 參數卡：標題 & 開關 → 說明 → 滑桿 */}
        {groups.map((group) => {
          const loopGroup =
            group.value === PREVIEW_INTRO_GROUP ? null : group.value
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
                  const value = readPreviewValue(config, control)
                  const isChanged =
                    value !== readPreviewValue(defaultConfig, control)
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
                        style={getPreviewFillStyle(value, control)}
                        onChange={(event) =>
                          onSlide(
                            group.value,
                            control,
                            Number(event.target.value),
                          )
                        }
                        onPointerUp={onSlideEnd}
                        onKeyUp={onSlideEnd}
                      />
                      <output
                        className={clsx(
                          "tunePanel-value",
                          isChanged && "tunePanel-value--changed",
                        )}
                      >
                        {formatPreviewValue(value, control.unit)}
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
