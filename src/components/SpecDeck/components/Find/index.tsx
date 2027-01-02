import { DECK_FIND_BOX, DECK_SCRIM } from "../../animations"
import type { SpecDeckWord, SpecDeckZone } from "../../types"
import styles from "./index.module.scss"
import { searchSpec, splitHit, type FindOption } from "./search"
import type { SpecLang, SpecSection } from "@/components/SpecPage/types"
import { useMemoizedFn, useMount } from "ahooks"
import clsx from "clsx"
import { AnimatePresence, motion } from "framer-motion"
import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react"

type FindPanelProps = {
  /** 上次找的字 */
  query: string
  onQuery: (query: string) => void
  zones: SpecDeckZone[]
  sections: SpecSection[]
  /** 可以找的字，不是換字的規格就沒有 */
  words?: SpecDeckWord[]
  lang: SpecLang
  /** 打開找到的那一個地方 */
  onPick: (option: FindOption) => void
  onClose: () => void
}

/** 找字面板：打字 → 找到的每一組與它在哪幾節 */
const FindPanel = memo(
  ({
    query,
    onQuery,
    zones,
    sections,
    words,
    lang,
    onPick,
    onClose,
  }: FindPanelProps) => {
    const inputRef = useRef<HTMLInputElement>(null)
    const listRef = useRef<HTMLDivElement>(null)
    /** 上下鍵選到第幾個地方 */
    const [picked, setPicked] = useState(0)
    /** 繁體換成簡體，字典還沒載好時照原字 */
    const [toCn, setToCn] = useState<(text: string) => string>(
      () => (text: string) => text,
    )

    useMount(() => {
      inputRef.current?.select()
      import("opencc-js/t2cn").then(({ Converter }) =>
        setToCn(() => Converter({ from: "tw", to: "cn" })),
      )
    })

    /** 比對前統一換成簡體小寫，字數不變才能照位置標出命中的字 */
    const toText = useCallback(
      (text: string) => toCn(text).toLowerCase(),
      [toCn],
    )
    const groups = useMemo(
      () => searchSpec({ query, zones, sections, words: words ?? [], toText }),
      [query, zones, sections, words, toText],
    )
    /** 每一個點得到的地方，上下鍵照這個順序走 */
    const options = groups.flatMap((group) => group.options)
    const current = options[Math.min(picked, options.length - 1)]

    // 選到的地方捲進來
    useEffect(() => {
      listRef.current
        ?.querySelector(".deckFind-option--on")
        ?.scrollIntoView({ block: "nearest" })
    }, [current])

    const handleChange = useMemoizedFn(
      (event: ChangeEvent<HTMLInputElement>) => {
        setPicked(0)
        onQuery(event.target.value)
      },
    )

    /** 上下鍵換一個地方，Enter 打開；還在選字的 Enter 不算 */
    const handleKeyDown = useMemoizedFn((event: KeyboardEvent) => {
      if (event.nativeEvent.isComposing) return
      const { key } = event
      if (key === "ArrowDown" || key === "ArrowUp") {
        event.preventDefault()
        const next = picked + (key === "ArrowDown" ? 1 : -1)
        setPicked(Math.max(0, Math.min(options.length - 1, next)))
      }
      if (key === "Enter" && current) onPick(current)
    })

    const hint = words ? "找一個字，或一頁的名字" : "找一章、一節的名字"

    /** 命中的那幾個字標出來 */
    const renderHit = (text: string) => {
      const parts = splitHit(text, query, toText)
      if (!parts) return text
      const [before, hit, after] = parts
      return (
        <>
          {before}
          <mark>{hit}</mark>
          {after}
        </>
      )
    }

    return (
      <motion.div className={styles.deckFind} {...DECK_SCRIM}>
        <div className="deckFind-scrim" onClick={onClose} />

        <motion.div
          className="deckFind-box"
          role="dialog"
          aria-label={hint}
          {...DECK_FIND_BOX}
        >
          <input
            ref={inputRef}
            className="deckFind-input"
            value={query}
            placeholder={lang === "cn" ? toCn(hint) : hint}
            autoFocus
            onChange={handleChange}
            onKeyDown={handleKeyDown}
          />

          {/* 找到的：有打字才顯示 */}
          {query.trim() && (
            <div ref={listRef} className="deckFind-list">
              {groups.map(({ key, word, chapter, options: places }) => (
                <div key={key} className="deckFind-group">
                  {/* 一個字：舊的叫什麼 → 新字 */}
                  {word && (
                    <div className="deckFind-name">
                      {word.nows.map((now) => (
                        <s key={now}>{renderHit(now)}</s>
                      ))}
                      <b className="deckFind-after">
                        {renderHit(word.after.replace(/\n/g, " ／ ") || "拿掉")}
                      </b>
                    </div>
                  )}
                  {/* 一章 */}
                  {chapter && (
                    <div className="deckFind-name">
                      <b>
                        <em>{chapter.no}</em>
                        {renderHit(chapter.title)}
                      </b>
                    </div>
                  )}
                  {/* 在哪幾節 */}
                  <div className="deckFind-options">
                    {places.map((option, i) => (
                      <button
                        key={i}
                        type="button"
                        className={clsx(
                          "deckFind-option",
                          option === current && "deckFind-option--on",
                        )}
                        title={option.spot?.place}
                        onClick={() => onPick(option)}
                      >
                        {option.no} {renderHit(option.title)}
                        {option.spot?.off && <small>{option.spot.off}</small>}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              {groups.length === 0 && (
                <p className="deckFind-none">找不到「{query.trim()}」</p>
              )}
            </div>
          )}
        </motion.div>
      </motion.div>
    )
  },
)

FindPanel.displayName = "FindPanel"

type FindProps = Omit<FindPanelProps, "query" | "onQuery"> & {
  isOpen: boolean
}

/** 找字：關掉再打開，上次找的字還在 */
const Find = memo(({ isOpen, ...rest }: FindProps) => {
  const [query, setQuery] = useState("")

  return (
    <AnimatePresence>
      {isOpen && <FindPanel {...rest} query={query} onQuery={setQuery} />}
    </AnimatePresence>
  )
})

Find.displayName = "Find"

export default Find
