import type { SpecDeckPage, SpecDeckZone } from "../../types"
import Icon from "../Icon"
import Title from "../Title"
import styles from "./index.module.scss"
import type { SpecLang, SpecTheme } from "@/components/SpecPage/types"
import { memo, type ReactNode } from "react"

type HeadProps = {
  zones: SpecDeckZone[]
  /** 正在看哪一頁，首頁沒有 */
  page?: SpecDeckPage
  /** 從哪一節跳過來的 */
  from: string | null
  /** 找的是字，還是章節 */
  hasWords: boolean
  theme: SpecTheme
  lang: SpecLang
  /** 複製給 AI 的鈕，沒有就不顯示 */
  copy?: ReactNode
  onBack: () => void
  /** 打開某一節 */
  onOpen: (no: string) => void
  onFind: () => void
  onToggleTheme: () => void
  onToggleLang: () => void
}

/** 頂列：沒有框，打開後左邊是章名，右邊固定是找字、複製給 AI、繁簡、深淺 */
const Head = memo(
  ({
    zones,
    page,
    from,
    hasWords,
    theme,
    lang,
    copy,
    onBack,
    onOpen,
    onFind,
    onToggleTheme,
    onToggleLang,
  }: HeadProps) => {
    const findLabel = hasWords ? "找一個字（按 /）" : "找內容（按 /）"
    const langLabel = lang === "cn" ? "換成繁體" : "換成簡體"
    const themeLabel = theme === "dark" ? "換成淺色" : "換成深色"

    return (
      <header className={styles.deckHead} data-deck-part="head">
        {/* 返回 & 章名 & 這一節：打開後才顯示 */}
        {page && (
          <Title
            key={page.item.no}
            zones={zones}
            page={page}
            from={from}
            onBack={onBack}
            onOpen={onOpen}
          />
        )}

        {/* 找字 & 複製給 AI & 繁簡 & 深淺 */}
        <div className="deckHead-tools">
          <button
            type="button"
            className="deckHead-tool"
            aria-label={findLabel}
            title={findLabel}
            onClick={onFind}
          >
            <Icon name="search" />
          </button>
          {copy}
          <button
            type="button"
            className="deckHead-tool"
            aria-label={langLabel}
            title={langLabel}
            onClick={onToggleLang}
          >
            {lang === "cn" ? "简" : "繁"}
          </button>
          <button
            type="button"
            className="deckHead-tool"
            aria-label={themeLabel}
            title={themeLabel}
            onClick={onToggleTheme}
          >
            <Icon name={theme === "dark" ? "moon" : "sun"} />
          </button>
        </div>
      </header>
    )
  },
)

Head.displayName = "Head"

export default Head
