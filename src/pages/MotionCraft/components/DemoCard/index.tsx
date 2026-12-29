import { DEMO_CARD_COPIED_MS, getMotionCraftCardUrl } from "../../constants"
import {
  buildMotionCraftDevNote,
  buildMotionCraftPrompt,
  MOTION_CRAFT_DEV_NOTES,
  MOTION_CRAFT_PROMPT_BODIES,
  MOTION_CRAFT_PROMPT_DEFAULT,
} from "../../prompts"
import type { DemoCategory } from "../../types"
import DetailEntry from "../DetailEntry"
import {
  DEMO_COPY_HOVER,
  DEMO_REPLAY_SPIN,
  DEMO_SIDE_SWAP,
  DEMO_VARIANT_TAP,
} from "./animations"
import styles from "./index.module.scss"
import useStageImages from "./useStageImages"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn, useTimeout } from "ahooks"
import clsx from "clsx"
import { motion } from "framer-motion"
import {
  createContext,
  type CSSProperties,
  memo,
  type ReactNode,
  useContext,
  useRef,
  useState,
} from "react"

type DemoCardMeta = {
  /** 網址上的名字 */
  name: string
  /** 編號 */
  no: string
  /** 分類名稱 */
  categoryLabel: string
  /** 是不是單件頁 */
  isSingle: boolean
  /** 內容比展示區高、要在框裡捲 */
  isLong: boolean
  /** 全部頁目前的篩選，單件頁沒有 */
  category?: DemoCategory | "all"
}

/** 頁面給每張卡的編號與分類 */
export const DemoCardMetaContext = createContext<DemoCardMeta | null>(null)

type DemoControl = {
  /** 鈕上的字 */
  label: string
  /** 是不是目前選中的那一顆，不分選中的操作不給 */
  isActive?: boolean
  onClick: () => void
}

type DemoCardProps = {
  /** 卡片標題 */
  title: string
  /** 一句判準 */
  desc: string
  /** 展示區上方工具列：只放被展示的介面自己的操作（頁籤、翻頁） */
  toolbar?: ReactNode
  /** 這一版在做什麼，一句話 */
  note?: string
  /** 重播，給了旁欄才有重播鈕 */
  onReplay?: () => void
  /** 點展示區也重播，展示區裡有可以按的東西就不開 */
  isStageReplay?: boolean
  /** 展示區自己會等圖（有載入畫面），外框就不放佔位 */
  isSelfLoading?: boolean
  /** 圖到齊了，一打開就自己播的卡從這裡開播 */
  onReady?: () => void
  /** 重播以外的操作（張數、模擬投注） */
  controls?: DemoControl[]
  /** 目前看的版本，沒有分版本就不給 */
  variant?: string
  /** 這一件的所有版本 */
  variantOptions?: { value: string; label: string }[]
  /** 在旁欄選了某一版 */
  onVariantChange?: (value: string) => void
  /** 外層 module class，各 demo 自己的 BEM 掛在這下面 */
  className?: string
  children: ReactNode
}

type DemoColProps = {
  /** 欄位標籤，並排兩欄要分辨時才給 */
  label?: string
  children: ReactNode
}

/** 展示欄：標籤 → 內容 */
const DemoCol = memo(({ label, children }: DemoColProps) => (
  <div className="demoCard-col">
    {label && <span className="demoCard-colLabel">{label}</span>}
    <div className="demoCard-colBody">{children}</div>
  </div>
))

type SideTextProps = {
  /** 一行一件事的說明 */
  text: string
}

/** 旁欄一整塊說明的字，不是條列的那幾行是小標 */
const SideText = memo(({ text }: SideTextProps) => (
  <>
    {text.split("\n").map((line, index) => (
      <span
        key={index}
        className={clsx(
          "demoCard-line",
          line.startsWith("- ")
            ? "demoCard-line--item"
            : line && "demoCard-promptTitle",
        )}
      >
        {line}
      </span>
    ))}
  </>
))

/** demo 一列：左邊說明 → 中間展示區（工具列 → 各欄）→ 右邊旁欄 */
const DemoCardBase = memo(
  ({
    title,
    desc,
    toolbar,
    note,
    onReplay,
    isStageReplay,
    isSelfLoading = false,
    onReady,
    controls,
    variant,
    variantOptions,
    onVariantChange,
    className,
    children,
  }: DemoCardProps) => {
    /** 編號與所在的頁 */
    const meta = useContext(DemoCardMetaContext)
    /** 剛複製過的是哪一個，空字串表示沒有 */
    const [copied, setCopied] = useState<"" | "link" | "prompt" | "dev">("")
    /** 重播了幾次 */
    const [replayCount, setReplayCount] = useState(0)
    /** 給開發那一塊 */
    const devRef = useRef<HTMLDetailsElement>(null)
    /** 展示區，圖到齊前放佔位 */
    const { stageRef, isWaiting } = useStageImages({ isSelfLoading, onReady })

    // 複製後過一下恢復原本的字
    useTimeout(() => setCopied(""), copied ? DEMO_CARD_COPIED_MS : undefined)

    /** 目前這一版排第幾 */
    const variantIndex = Math.max(
      variantOptions?.findIndex((option) => option.value === variant) ?? 0,
      0,
    )
    /** 目前版本的名稱 */
    const variantLabel = variantOptions?.[variantIndex]?.label
    /** 幾選一的操作（張數） */
    const choices =
      controls?.filter((item) => item.isActive !== undefined) ?? []
    /** 按一下就做的操作（模擬投注） */
    const actions =
      controls?.filter((item) => item.isActive === undefined) ?? []
    /** 版本清單與幾選一的選中底位置 */
    const cssVars = {
      "--variant-index": variantIndex,
      "--seg-index": Math.max(
        choices.findIndex((item) => item.isActive),
        0,
      ),
      "--seg-count": choices.length,
    } as CSSProperties
    /** 這一版的網址 */
    const url = meta ? getMotionCraftCardUrl(meta.name, variant) : ""
    /** 這一版的效果描述 */
    const promptBody =
      MOTION_CRAFT_PROMPT_BODIES[meta?.name ?? ""]?.[
        variant ?? MOTION_CRAFT_PROMPT_DEFAULT
      ] ?? ""
    /** 要開發配合的做法與數字，沒有就不顯示 */
    const devNote = MOTION_CRAFT_DEV_NOTES[meta?.name ?? ""]

    /** 重播 → 圖示跟著轉一圈 */
    const handleReplay = useMemoizedFn(() => {
      setReplayCount((prev) => prev + 1)
      onReplay?.()
    })
    /** 點複製連結 → 把這一版的網址放進剪貼簿 */
    const handleCopyLink = useMemoizedFn(async () => {
      await navigator.clipboard.writeText(url)
      setCopied("link")
    })
    /** 點複製提示詞 → 把完整的提示詞放進剪貼簿 */
    const handleCopyPrompt = useMemoizedFn(async () => {
      await navigator.clipboard.writeText(
        buildMotionCraftPrompt({ title, variantLabel, body: promptBody, url }),
      )
      setCopied("prompt")
    })
    /** 點複製給開發 → 把做法與數字放進剪貼簿 */
    const handleCopyDev = useMemoizedFn(async () => {
      await navigator.clipboard.writeText(
        buildMotionCraftDevNote({ title, body: devNote, url }),
      )
      setCopied("dev")
    })
    /** 點給開發的標題 → 打開時捲到內容 */
    const handleDevClick = useMemoizedFn(() => {
      if (devRef.current?.open) return
      const isStill = window.matchMedia("(prefers-reduced-motion: reduce)")
      requestAnimationFrame(() =>
        devRef.current?.scrollIntoView({
          behavior: isStill.matches ? "auto" : "smooth",
        }),
      )
    })

    return (
      <section
        className={clsx(
          styles.demoCard,
          meta?.isSingle && styles["demoCard--single"],
          meta?.isLong && styles["demoCard--long"],
          className,
        )}
        style={cssVars}
      >
        {/* 說明：大編號 → 標題 → 一句判準 → 去對照頁 */}
        <header className="demoCard-head">
          {meta && <span className="demoCard-no">{meta.no}</span>}
          <h2 className="demoCard-title">{title}</h2>
          <p className="demoCard-desc">{desc}</p>
          {/* 去對照頁：有對照頁的那幾件才顯示 */}
          {meta && <DetailEntry name={meta.name} category={meta.category} />}
        </header>
        {/* 展示區：工具列 → 各欄 */}
        <div
          ref={stageRef}
          className={clsx(
            "demoCard-stage",
            isStageReplay && "demoCard-stage--replay",
            isWaiting && "demoCard-stage--waiting",
          )}
          onClick={isStageReplay ? handleReplay : undefined}
        >
          {toolbar && <div className="demoCard-toolbar">{toolbar}</div>}
          <div className="demoCard-grid">{children}</div>
        </div>
        {/* 旁欄：操作 → 版本清單 → 這一版的說明 → 提示詞 → 複製提示詞 & 複製連結 → 給開發 */}
        {meta && (
          <aside className="demoCard-side">
            {(onReplay || controls) && (
              <div className="demoCard-ops">
                {onReplay && (
                  <MotionButton
                    className="demoCard-op demoCard-op--replay"
                    whileHover={DEMO_COPY_HOVER}
                    onClick={handleReplay}
                  >
                    <motion.svg
                      className="demoCard-opIcon"
                      viewBox="0 0 16 16"
                      animate={{ rotate: replayCount * -360 }}
                      transition={DEMO_REPLAY_SPIN}
                    >
                      <path d="M3.2 8a4.8 4.8 0 1 0 1.5-3.5" />
                      <path d="M4.9 1.9v2.8H2.1" />
                    </motion.svg>
                    重播
                  </MotionButton>
                )}
                {/* 按一下就做的操作 */}
                {actions.map((control) => (
                  <MotionButton
                    key={control.label}
                    className="demoCard-op"
                    onClick={control.onClick}
                  >
                    {control.label}
                  </MotionButton>
                ))}
                {/* 幾選一的操作 */}
                {choices.length > 0 && (
                  <div
                    className={clsx(
                      "demoCard-seg",
                      choices.length >= 5 && "demoCard-seg--many",
                    )}
                  >
                    <span className="demoCard-segMarker" />
                    {choices.map((control) => (
                      <MotionButton
                        key={control.label}
                        className={clsx(
                          "demoCard-segItem",
                          control.isActive && "demoCard-segItem--active",
                        )}
                        whileTap={DEMO_VARIANT_TAP}
                        onClick={control.onClick}
                      >
                        {control.label}
                      </MotionButton>
                    ))}
                  </div>
                )}
                {isStageReplay && (
                  <span className="demoCard-opHint">點畫面也能重播</span>
                )}
              </div>
            )}
            {variantOptions && (
              <>
                <span className="demoCard-sideLabel">
                  選一版 · 共 {variantOptions.length} 版
                </span>
                <div className="demoCard-variants">
                  {/* 選中底 */}
                  <span className="demoCard-variantMarker" />
                  {variantOptions.map((option) => (
                    <MotionButton
                      key={option.value}
                      className={clsx(
                        "demoCard-variant",
                        option.value === variant && "demoCard-variant--active",
                      )}
                      whileTap={DEMO_VARIANT_TAP}
                      onClick={() => onVariantChange?.(option.value)}
                    >
                      {option.label}
                    </MotionButton>
                  ))}
                </div>
              </>
            )}
            {note && (
              <motion.p
                key={variant}
                className="demoCard-note"
                {...DEMO_SIDE_SWAP}
              >
                {note}
              </motion.p>
            )}
            {promptBody && (
              <>
                <span className="demoCard-sideLabel">使用者會看到</span>
                <motion.pre
                  key={variant}
                  className="demoCard-prompt"
                  {...DEMO_SIDE_SWAP}
                >
                  <SideText text={promptBody} />
                </motion.pre>
              </>
            )}
            <div className="demoCard-actions">
              {promptBody && (
                <MotionButton
                  className="demoCard-copy demoCard-copy--main"
                  whileHover={DEMO_COPY_HOVER}
                  onClick={handleCopyPrompt}
                >
                  {copied === "prompt" ? "已複製" : "複製提示詞"}
                </MotionButton>
              )}
              <MotionButton className="demoCard-copy" onClick={handleCopyLink}>
                {copied === "link" ? "已複製" : "複製連結"}
              </MotionButton>
            </div>
            {promptBody && (
              <p className="demoCard-sideNote">
                複製提示詞時，會自動附上給 AI 的說明與這一版的連結。
                {devNote && "精確的秒數與做法在下面的「給開發」。"}
              </p>
            )}
            {/* 給開發：做法與數字 → 複製 */}
            {devNote && (
              <details ref={devRef} className="demoCard-dev">
                <summary className="demoCard-devHead" onClick={handleDevClick}>
                  給開發：做法與數字
                </summary>
                <pre className="demoCard-prompt">
                  <SideText text={devNote} />
                </pre>
                <MotionButton
                  className="demoCard-copy demoCard-copy--dev"
                  onClick={handleCopyDev}
                >
                  {copied === "dev" ? "已複製" : "複製給開發"}
                </MotionButton>
              </details>
            )}
          </aside>
        )}
      </section>
    )
  },
)

const DemoCard = Object.assign(DemoCardBase, { Col: DemoCol })

export default DemoCard
