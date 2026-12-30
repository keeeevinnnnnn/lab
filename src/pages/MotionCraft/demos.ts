import CaptionFoldDemo from "./components/CaptionFoldDemo"
import CardListDemo from "./components/CardListDemo"
import CheckInDemo from "./components/CheckInDemo"
import ClaimAllDemo from "./components/ClaimAllDemo"
import ClaimBankDemo from "./components/ClaimBankDemo"
import ClaimCoinDemo from "./components/ClaimCoinDemo"
import ClaimFeaturedDemo from "./components/ClaimFeaturedDemo"
import ClaimResultDemo from "./components/ClaimResultDemo"
import CoinFlightDemo from "./components/CoinFlightDemo"
import CompareTableDemo from "./components/CompareTableDemo"
import DwellDemo from "./components/DwellDemo"
import EventEntryDemo from "./components/EventEntryDemo"
import FlipShadowDemo from "./components/FlipShadowDemo"
import FocusFrameDemo from "./components/FocusFrameDemo"
import GameListDemo from "./components/GameListDemo"
import HoldDemo from "./components/HoldDemo"
import MissionListDemo from "./components/MissionListDemo"
import NoticeStackDemo from "./components/NoticeStackDemo"
import PanelDemo from "./components/PanelDemo"
import PickCardDemo from "./components/PickCardDemo"
import PickSumDemo from "./components/PickSumDemo"
import PocketDemo from "./components/PocketDemo"
import PoolDemo from "./components/PoolDemo"
import PoolRollDemo from "./components/PoolRollDemo"
import RecheckDemo from "./components/RecheckDemo"
import SceneEnterDemo from "./components/SceneEnterDemo"
import ScrollFadeDemo from "./components/ScrollFadeDemo"
import ShiftStaggerDemo from "./components/ShiftStaggerDemo"
import SlideConfirmDemo from "./components/SlideConfirmDemo"
import SpotPressDemo from "./components/SpotPressDemo"
import StaggerDemo from "./components/StaggerDemo"
import StickyCtaDemo from "./components/StickyCtaDemo"
import SwapPulseDemo from "./components/SwapPulseDemo"
import TableEnterDemo from "./components/TableEnterDemo"
import TablePageDemo from "./components/TablePageDemo"
import TaskCheckDemo from "./components/TaskCheckDemo"
import TaskIslandDemo from "./components/TaskIslandDemo"
import TaskToastDemo from "./components/TaskToastDemo"
import YesterdayBankDemo from "./components/YesterdayBankDemo"
import YesterdayClaimDemo from "./components/YesterdayClaimDemo"
import { DEMO_CATEGORY_TABS } from "./constants"
import type { DemoCategory } from "./types"
import type { ComponentType } from "react"

/** 頁面上的 demo 清單，順序即編號；name 用在網址，title 給索引用，跟卡片標題一字不差 */
// prettier-ignore
export const MOTION_CRAFT_DEMOS: { name: string; title: string; category: DemoCategory; Component: ComponentType }[] = [
  { name: "compareTable", title: "比較表重點欄揭曉", category: "list", Component: CompareTableDemo },
  { name: "stagger", title: "列表進場編排", category: "list", Component: StaggerDemo },
  { name: "tableEnter", title: "表格進場", category: "list", Component: TableEnterDemo },
  { name: "cardList", title: "卡片列表進場", category: "list", Component: CardListDemo },
  { name: "tablePage", title: "表格換頁", category: "list", Component: TablePageDemo },
  { name: "pocket", title: "建立後放大成整頁，關閉時散成沙", category: "flow", Component: PocketDemo },
  { name: "panel", title: "面板互換", category: "flow", Component: PanelDemo },
  { name: "checkIn", title: "簽到進程", category: "flow", Component: CheckInDemo },
  { name: "missionList", title: "聖誕任務列表", category: "flow", Component: MissionListDemo },
  { name: "pool", title: "獎池九宮格列表", category: "flow", Component: PoolDemo },
  { name: "stickyCta", title: "懸底按鈕", category: "flow", Component: StickyCtaDemo },
  { name: "dwell", title: "停留時間畫出來", category: "flow", Component: DwellDemo },
  { name: "focusFrame", title: "取景框在目標之間滑", category: "flow", Component: FocusFrameDemo },
  { name: "poolRoll", title: "逐位滾輪換值", category: "flow", Component: PoolRollDemo },
  { name: "scrollFade", title: "捲動區邊緣漸隱", category: "flow", Component: ScrollFadeDemo },
  { name: "hold", title: "按住才確認", category: "flow", Component: HoldDemo },
  { name: "flipShadow", title: "翻面的影子", category: "flow", Component: FlipShadowDemo },
  { name: "shiftStagger", title: "補位按距離錯拍", category: "list", Component: ShiftStaggerDemo },
  { name: "spotPress", title: "追光卡按下回饋", category: "flow", Component: SpotPressDemo },
  { name: "captionFold", title: "說明跟著主體收放", category: "flow", Component: CaptionFoldDemo },
  { name: "swapPulse", title: "縮到最小時換面", category: "flow", Component: SwapPulseDemo },
  { name: "taskToast", title: "同一則提示走完過程", category: "flow", Component: TaskToastDemo },
  { name: "recheck", title: "資格一條一條重新檢查", category: "flow", Component: RecheckDemo },
  { name: "slideConfirm", title: "滑到底才確認", category: "flow", Component: SlideConfirmDemo },
  { name: "noticeStack", title: "通知疊成一疊", category: "list", Component: NoticeStackDemo },
  { name: "taskIsland", title: "背景處理中的膠囊", category: "flow", Component: TaskIslandDemo },
  { name: "taskCheck", title: "任務完成打勾", category: "flow", Component: TaskCheckDemo },
  { name: "gameList", title: "遊戲列表與徽章", category: "list", Component: GameListDemo },
  { name: "sceneEnter", title: "載入接整頁進場", category: "flow", Component: SceneEnterDemo },
  { name: "claimCoin", title: "領取鈕變金幣", category: "flow", Component: ClaimCoinDemo },
  { name: "coinFlight", title: "金幣飛進看板", category: "flow", Component: CoinFlightDemo },
  { name: "pickCard", title: "二選一翻牌", category: "flow", Component: PickCardDemo },
  { name: "pickSum", title: "翻牌的結算金額", category: "flow", Component: PickSumDemo },
  { name: "claimAll", title: "一鍵領取", category: "flow", Component: ClaimAllDemo },
  { name: "claimBank", title: "一鍵領取投進小豬", category: "flow", Component: ClaimBankDemo },
  { name: "yesterdayClaim", title: "昨日獎金補領", category: "flow", Component: YesterdayClaimDemo },
  { name: "yesterdayBank", title: "昨日獎金投進小豬", category: "flow", Component: YesterdayBankDemo },
  { name: "eventEntry", title: "活動入口彈窗", category: "flow", Component: EventEntryDemo },
  { name: "claimResult", title: "單張領取彈窗", category: "flow", Component: ClaimResultDemo },
  { name: "claimFeatured", title: "大精選一鍵領取", category: "flow", Component: ClaimFeaturedDemo },
]

/** 內容比展示區高、要在框裡捲的幾件：視窗不夠高時不放大 */
const MOTION_CRAFT_LONG_DEMOS = ["missionList", "pool", "sceneEnter"]

/** 某一件給卡片用的資料：網址名字、編號、分類名稱、是不是單件頁 */
export const getMotionCraftDemoMeta = (index: number, isSingle: boolean) => ({
  name: MOTION_CRAFT_DEMOS[index].name,
  no: String(index + 1).padStart(2, "0"),
  categoryLabel:
    DEMO_CATEGORY_TABS.find(
      (tab) => tab.value === MOTION_CRAFT_DEMOS[index].category,
    )?.label ?? "",
  isSingle,
  isLong: MOTION_CRAFT_LONG_DEMOS.includes(MOTION_CRAFT_DEMOS[index].name),
})

/** 各分類 demo 數，all 為全部 */
export const MOTION_CRAFT_DEMO_COUNTS = MOTION_CRAFT_DEMOS.reduce<
  Record<DemoCategory | "all", number>
>(
  (counts, demo) => ({ ...counts, [demo.category]: counts[demo.category] + 1 }),
  {
    all: MOTION_CRAFT_DEMOS.length,
    feedback: 0,
    principle: 0,
    list: 0,
    flow: 0,
  },
)
