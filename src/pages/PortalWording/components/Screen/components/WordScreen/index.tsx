import {
  getPortalCellLines,
  getPortalShot,
  getPortalShotChanges,
  PORTAL_SIDE_KINDS,
  PORTAL_SPLIT_MARKS,
  revealPortalWord,
  scrollPortalColumn,
} from "../../../../constants"
import type { PortalShot } from "../../../../shotTypes"
import type { PortalWordBlock, PortalWordPage } from "../../../../types"
import { ShotContext } from "../../shotContext"
import useSyncScroll from "../../useSyncScroll"
import DialogShot from "../DialogShot"
import FormShot from "../FormShot"
import LoginShot from "../LoginShot"
import Note from "../Note"
import PageShot from "../PageShot"
import Pane from "../Pane"
import PhoneShot from "../PhoneShot"
import Sidebar from "../Sidebar"
import styles from "./index.module.scss"
import { getSpecIndexKey, getSpecRowKey } from "@/components/SpecPage/constants"
import { useSpec } from "@/components/SpecPage/context"
import clsx from "clsx"
import { memo, useEffect, useRef } from "react"

type WordScreenProps = {
  /** 哪一頁 */
  page: PortalWordPage
  /** 頁面上的哪一塊 */
  block: PortalWordBlock
  /** 正在講第幾個字 */
  focus: number | null
}

/** 某一塊的示意畫面：現在與改版後兩張一起看 */
const WordScreen = memo(({ page, block, focus }: WordScreenProps) => {
  const { index } = useSpec()

  /** 包住兩張畫面的那一層 */
  const boardRef = useRef<HTMLDivElement>(null)
  /** 上一次畫的是哪一張 */
  const lastShotRef = useRef<PortalShot | undefined>(undefined)

  const { release, events } = useSyncScroll()

  /** 畫哪一張 */
  const { shot, absent, mark } = getPortalShot(block.no, focus)

  // 換了要講的字 → 表格左右捲到那一欄，再把它捲進右邊這一欄看得到的範圍
  useEffect(() => {
    const board = boardRef.current
    const isSame = lastShotRef.current === shot
    lastShotRef.current = shot

    const marks = board?.querySelectorAll("[data-focus]") ?? []
    if (!board || !marks[0]) return
    release()
    scrollPortalColumn(board, marks[0], isSame)
    Array.from(marks).reverse().forEach(revealPortalWord)
  }, [shot, focus, release])

  if (!shot) return null

  /** 正在講的字 */
  const word = focus === null ? undefined : block.words[focus]

  /** 改版後的麵包屑，頁籤的名稱照畫面停在哪個頁籤 */
  const tabName =
    shot.kind === "page" && shot.tabs
      ? getPortalCellLines(
          shot.tabs.names[shot.tabs.active] ?? "",
          block.words,
          true,
        )[0]
      : undefined
  const crumbAfter = (block.crumb ?? page.crumb).replace(
    "[tab name]",
    tabName ?? "[tab name]",
  )
  /** 頁面最上面那一條，選單與登入頁沒有 */
  const crumb = crumbAfter
    ? {
        now: `Location > ${block.crumbNow ?? page.crumbNow}`,
        after: crumbAfter,
      }
    : undefined

  /** 這個字還沒定案的地方，照別章指回來的 */
  const asks = word
    ? index?.backlinks
        .get(
          getSpecIndexKey(block.no, getSpecRowKey(word.now || "（現在沒有）")),
        )
        ?.map((link) => `${link.label}：${link.name}`)
    : undefined

  /** 某個版本的短標：這個字不只是換字 */
  const getMarks = (isAfter: boolean) => {
    if (!word) return []
    if (!isAfter) return word.now ? [] : ["現在沒有"]
    if (!word.after) return ["拿掉"]
    const isSplit = word.after.includes("\n")
    return [
      mark ?? (isSplit ? PORTAL_SPLIT_MARKS[shot.kind] : undefined),
    ].filter((item) => item !== undefined)
  }

  /** 這一張改了哪幾欄、改了多少 */
  const changes = getPortalShotChanges(shot, focus)

  /** 照種類畫 */
  const renderShot = () => {
    switch (shot.kind) {
      case "page":
        return <PageShot shot={shot} crumb={crumb} />
      case "dialog":
        return <DialogShot shot={shot} />
      case "phone":
        return <PhoneShot shot={shot} />
      case "menu":
        return <Sidebar items={shot.items} />
      case "form":
        return <FormShot shot={shot} />
      case "login":
        return <LoginShot label={shot.label} hint={shot.hint} />
      case "crumb":
        return <PageShot shot={{ kind: "page" }} crumb={(focus ?? 0) + 1} />
    }
  }

  return (
    <div className={styles.wordScreen}>
      {/* 這一張是什麼，畫不出來的寫原因 */}
      {absent ? <Note text={absent} /> : <Note text={shot.name} {...changes} />}

      {/* 現在 & 改版後 */}
      <div
        key={`${block.no} ${shot.name}`}
        ref={boardRef}
        className={clsx(
          "wordScreen-pair",
          PORTAL_SIDE_KINDS.includes(shot.kind) && "wordScreen-pair--side",
        )}
        {...events}
      >
        {[false, true].map((isAfter) => (
          <ShotContext.Provider
            key={String(isAfter)}
            value={{ words: block.words, focus, isAfter }}
          >
            <Pane
              isAfter={isAfter}
              word={
                word &&
                getPortalCellLines(word, block.words, isAfter).join(" ／ ")
              }
              marks={getMarks(isAfter)}
              asks={isAfter ? asks : undefined}
            >
              {renderShot()}
            </Pane>
          </ShotContext.Provider>
        ))}
      </div>

      {/* 圖例 → 補充 */}
      <div className="wordScreen-foot">
        <div className="wordScreen-legend">
          <span className="wordScreen-sample">改過的字</span>
          <span className="wordScreen-sample wordScreen-sample--focus">
            正在講的
          </span>
          <span className="wordScreen-sample wordScreen-sample--empty">
            沒有這個字
          </span>
        </div>
        示意畫面，字以左邊的表為準。沒畫出來的欄位不是拿掉。
      </div>
    </div>
  )
})

export default WordScreen
