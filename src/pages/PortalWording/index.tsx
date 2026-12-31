import CardBoard from "./components/CardBoard"
import Overview from "./components/Overview"
import RefWords from "./components/RefWords"
import Screen from "./components/Screen"
import SplitWords from "./components/SplitWords"
import { PORTAL_WORDING_GROUPS, PORTAL_WORDING_SCENES } from "./constants"
import { PORTAL_WORDING_SECTIONS } from "./content"
import { PORTAL_REFS_NO } from "./contentDecided"
import { PORTAL_OVERVIEW, PORTAL_OVERVIEW_COPY } from "./overview"
import { PORTAL_SPLIT_NO } from "./splitWords"
import SpecBook from "@/components/SpecBook"
import { useMemoizedFn } from "ahooks"

/** 規格書：代理後台的語言切換與英文用字 */
const PortalWording = () => {
  /** 畫出示意畫面，只有語言切換那一張 */
  const renderScreen = useMemoizedFn(() => <Screen />)

  /** 畫出某一節的大圖；2.4 與 19.4 是平常收著的對照表 */
  const renderBoard = useMemoizedFn((no: string) => {
    if (no === PORTAL_SPLIT_NO) return <SplitWords />
    if (no === PORTAL_REFS_NO) return <RefWords />
    return <CardBoard no={no} />
  })

  return (
    <SpecBook
      kicker="規格書"
      title="代理後台：語言與英文用字"
      lead="只談翻譯，功能調整不在這份"
      sections={PORTAL_WORDING_SECTIONS}
      scenes={PORTAL_WORDING_SCENES}
      overview={{
        title: PORTAL_OVERVIEW.title,
        copy: PORTAL_OVERVIEW_COPY,
        content: <Overview />,
      }}
      groups={PORTAL_WORDING_GROUPS}
      renderScreen={renderScreen}
      renderBoard={renderBoard}
    />
  )
}

export default PortalWording
