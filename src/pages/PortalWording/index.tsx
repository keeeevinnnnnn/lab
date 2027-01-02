import { PORTAL_BOARDS } from "./board"
import { PORTAL_BRIEF } from "./brief"
import CardBoard from "./components/CardBoard"
import RefWords from "./components/RefWords"
import Screen from "./components/Screen"
import SplitWords from "./components/SplitWords"
import Thumb from "./components/Thumb"
import { getPortalThumbWidth, PORTAL_WORDING_SCENES } from "./constants"
import { PORTAL_WORDING_SECTIONS } from "./content"
import { PORTAL_REFS_NO } from "./contentDecided"
import { PORTAL_DETAILS } from "./detail"
import { PORTAL_FIND } from "./findWords"
import { PORTAL_HANDOFF } from "./handoff"
import { PORTAL_SPLIT_NO } from "./splitWords"
import SpecDeck from "@/components/SpecDeck"
import type { SpecDeckThumb } from "@/components/SpecDeck/types"
import { useMemoizedFn } from "ahooks"
import { useMemo } from "react"

/** 規格書：代理後台的語言切換與英文用字 */
const PortalWording = () => {
  /** 每一節的縮圖 */
  const thumb = useMemo<SpecDeckThumb>(
    () => ({
      getWidth: (no) => getPortalThumbWidth(PORTAL_BOARDS[no]),
      render: (no, isDone) => <Thumb no={no} isDone={isDone} />,
    }),
    [],
  )

  /** 畫出示意畫面，只有語言切換那一張 */
  const renderScreen = useMemoizedFn(() => <Screen />)

  /** 畫出某一節的大圖；17.4 與 19.4 是平常收著的對照表 */
  const renderBoard = useMemoizedFn((no: string) => {
    if (no === PORTAL_SPLIT_NO) return <SplitWords />
    if (no === PORTAL_REFS_NO) return <RefWords />
    return <CardBoard no={no} />
  })

  /** 這一節有沒有要先等別人的字 */
  const isStopNo = useMemoizedFn(
    (no: string) => (PORTAL_DETAILS[no]?.stops ?? []).length > 0,
  )

  return (
    <SpecDeck
      brief={PORTAL_BRIEF}
      sections={PORTAL_WORDING_SECTIONS}
      scenes={PORTAL_WORDING_SCENES}
      thumb={thumb}
      words={PORTAL_FIND}
      handoff={PORTAL_HANDOFF}
      isStopNo={isStopNo}
      renderScreen={renderScreen}
      renderBoard={renderBoard}
    />
  )
}

export default PortalWording
