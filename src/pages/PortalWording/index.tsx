import { PORTAL_BOARDS } from "./board"
import Board from "./components/Board"
import CardBoard from "./components/CardBoard"
import Overview from "./components/Overview"
import Screen from "./components/Screen"
import {
  getPortalWordingState,
  PORTAL_WORDING_GROUPS,
  PORTAL_WORDING_SCENES,
} from "./constants"
import { PORTAL_WORDING_SECTIONS } from "./content"
import { PORTAL_OVERVIEW, PORTAL_OVERVIEW_COPY } from "./overview"
import SpecBook from "@/components/SpecBook"
import { useMemoizedFn } from "ahooks"

/** 規格書：代理後台的語言切換與英文用字 */
const PortalWording = () => {
  /** 畫出某個情境的示意畫面 */
  const renderScreen = useMemoizedFn((scene: string) => {
    const state = getPortalWordingState(scene)
    return state && <Screen state={state} />
  })

  /** 畫出某一節的大圖，照後台畫的用字卡版 */
  const renderBoard = useMemoizedFn((no: string) =>
    PORTAL_BOARDS[no]?.isCard ? <CardBoard no={no} /> : <Board no={no} />,
  )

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
