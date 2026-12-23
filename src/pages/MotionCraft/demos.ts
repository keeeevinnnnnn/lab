import CardListDemo from "./components/CardListDemo"
import CheckInDemo from "./components/CheckInDemo"
import CompareTableDemo from "./components/CompareTableDemo"
import MissionListDemo from "./components/MissionListDemo"
import PanelDemo from "./components/PanelDemo"
import PocketDemo from "./components/PocketDemo"
import PoolDemo from "./components/PoolDemo"
import StaggerDemo from "./components/StaggerDemo"
import StickyCtaDemo from "./components/StickyCtaDemo"
import TableEnterDemo from "./components/TableEnterDemo"
import TablePageDemo from "./components/TablePageDemo"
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
]

/** 內容比展示區高、要在框裡捲的幾件：視窗不夠高時不放大 */
const MOTION_CRAFT_LONG_DEMOS = ["missionList", "pool"]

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
