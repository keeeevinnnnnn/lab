import { DECK_POP } from "../../animations"
import type { SpecDeckPage } from "../../types"
import useDismiss from "../../useDismiss"
import Icon from "../Icon"
import {
  COPY_DATE,
  COPY_DONE_MS,
  COPY_SCOPES,
  getCopyLength,
} from "./constants"
import styles from "./index.module.scss"
import {
  getSpecFileName,
  getSpecMeta,
  SPEC_ROLES,
} from "@/components/SpecPage/handoff/constants"
import { formatSpecHandoff } from "@/components/SpecPage/handoff/format"
import type {
  SpecHandoff,
  SpecRole,
  SpecScope,
} from "@/components/SpecPage/handoff/types"
import type {
  SpecIndex,
  SpecLang,
  SpecSection,
} from "@/components/SpecPage/types"
import { useDebounceFn, useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { AnimatePresence, motion } from "framer-motion"
import { memo, useMemo, useRef, useState, type CSSProperties } from "react"

type CopyProps = {
  handoff: SpecHandoff
  /** 這份規格叫什麼 */
  title: string
  sections: SpecSection[]
  index?: SpecIndex
  /** 正在看哪一頁，首頁沒有 */
  page?: SpecDeckPage
  lang: SpecLang
}

/** 複製給 AI：選複製多少，點給誰就複製好了 */
const Copy = memo(
  ({ handoff, title, sections, index, page, lang }: CopyProps) => {
    const [isOpen, setIsOpen] = useState(false)
    /** 複製多少 */
    const [kind, setKind] = useState<SpecScope["kind"]>(page ? "item" : "all")
    /** 剛複製了哪一個，內容還是網址 */
    const [done, setDone] = useState<{ role: SpecRole; isLink: boolean }>()
    const rootRef = useRef<HTMLDivElement>(null)

    const handleToggle = useMemoizedFn(() => setIsOpen(!isOpen))
    const handleClose = useMemoizedFn(() => setIsOpen(false))
    useDismiss(isOpen, [rootRef], handleClose)
    /** 過一下收掉「已複製」，連著複製就重新算 */
    const { run: clearDone } = useDebounceFn(() => setDone(undefined), {
      wait: COPY_DONE_MS,
    })

    const scope = useMemo<SpecScope>(
      () => ({
        kind,
        no: { item: page?.item.no, section: page?.section.no, all: undefined }[
          kind
        ],
      }),
      [kind, page],
    )
    /** 這一版的網址與日期 */
    const meta = useMemo(
      () =>
        getSpecMeta(
          handoff,
          `${window.location.origin}${window.location.pathname}`,
          COPY_DATE,
        ),
      [handoff],
    )
    /** 三個團隊各自會拿到的內容，打開面板才算 */
    const texts = useMemo(() => {
      if (!isOpen || !index) return undefined
      const toText = (role: SpecRole) =>
        formatSpecHandoff({
          title,
          sections,
          index,
          handoff,
          role,
          scope,
          meta,
        })
      return {
        frontend: toText("frontend"),
        backend: toText("backend"),
        qa: toText("qa"),
      }
    }, [isOpen, index, handoff, title, sections, scope, meta])

    const scopeAt = COPY_SCOPES.findIndex(({ value }) => value === kind)
    const scopeLabel = COPY_SCOPES[scopeAt]?.label
    /** 範圍的名稱 */
    const scopeName = {
      item: page?.item.title,
      section: page?.section.title,
      all: title,
    }[kind]

    /** 複製內容，畫面是簡體就跟著換成簡體 */
    const handleCopy = useMemoizedFn(async (role: SpecRole) => {
      const text = texts?.[role]
      if (!text) return
      if (lang === "cn") {
        const { Converter } = await import("opencc-js/t2cn")
        await navigator.clipboard.writeText(
          Converter({ from: "tw", to: "cn" })(text),
        )
      } else await navigator.clipboard.writeText(text)
      setDone({ role, isLink: false })
      clearDone()
    })

    /** 複製純文字的網址 */
    const handleLink = useMemoizedFn(async (role: SpecRole) => {
      await navigator.clipboard.writeText(
        `${meta.files}${role}/${getSpecFileName(scope)}`,
      )
      setDone({ role, isLink: true })
      clearDone()
    })

    return (
      <div ref={rootRef} className={styles.deckCopy}>
        <button
          type="button"
          className={clsx("deckHead-tool", isOpen && "deckCopy-btn--open")}
          aria-label="複製給 AI"
          aria-expanded={isOpen}
          title="複製給 AI"
          onClick={handleToggle}
        >
          <Icon name="copy" />
        </button>

        <AnimatePresence>
          {isOpen && texts && (
            <motion.div
              className="deckCopy-pop"
              role="dialog"
              aria-label="複製給 AI"
              {...DECK_POP}
            >
              {/* 複製多少：首頁只有整份 */}
              {page && (
                <div
                  className="deckCopy-scopes"
                  style={{ "--copy-at": scopeAt } as CSSProperties}
                >
                  <i />
                  {COPY_SCOPES.map(({ value, label }) => (
                    <button
                      key={value}
                      type="button"
                      className={clsx(
                        "deckCopy-scope",
                        value === kind && "deckCopy-scope--on",
                      )}
                      aria-pressed={value === kind}
                      onClick={() => setKind(value)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
              <p className="deckCopy-name">
                {scope.no && <em>{scope.no}</em>}
                {scopeName}
              </p>

              {/* 給誰 */}
              {SPEC_ROLES.map(({ value, label, desc }) => {
                const text = texts[value]
                const isDone = done?.role === value
                return (
                  <div
                    key={value}
                    className={clsx(
                      "deckCopy-role",
                      !text && "deckCopy-role--none",
                    )}
                  >
                    <button
                      type="button"
                      className="deckCopy-pick"
                      disabled={!text}
                      onClick={() => handleCopy(value)}
                    >
                      <b>給 {label}</b>
                      <span>
                        {text ? desc : `${scopeLabel}沒有${label}的事`}
                      </span>
                    </button>
                    {text && (
                      <>
                        <span
                          className={clsx(
                            "deckCopy-size",
                            isDone && "deckCopy-size--done",
                          )}
                          aria-live="polite"
                        >
                          {isDone ? (
                            <>
                              <Icon name="check" />
                              {done.isLink ? "已複製網址" : "已複製"}
                            </>
                          ) : (
                            <>
                              <em>{getCopyLength(text)}</em>
                              {/* 滑過才看得到，點這一列就是複製 */}
                              <strong>複製</strong>
                            </>
                          )}
                        </span>
                        <button
                          type="button"
                          className="deckCopy-link"
                          aria-label={`複製給${label}的網址`}
                          title="複製網址，讓 AI 自己去讀"
                          onClick={() => handleLink(value)}
                        >
                          <Icon name="link" />
                        </button>
                      </>
                    )}
                  </div>
                )
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    )
  },
)

Copy.displayName = "Copy"

export default Copy
