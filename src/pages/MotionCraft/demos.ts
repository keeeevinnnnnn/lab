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
import type { DemoCategory } from "./types"
import type { ComponentType } from "react"

/** 頁面上的 demo 清單，順序即編號 */
// prettier-ignore
export const MOTION_CRAFT_DEMOS: { name: string; category: DemoCategory; Component: ComponentType }[] = [
  { name: "compareTable", category: "list", Component: CompareTableDemo },
  { name: "stagger", category: "list", Component: StaggerDemo },
  { name: "tableEnter", category: "list", Component: TableEnterDemo },
  { name: "cardList", category: "list", Component: CardListDemo },
  { name: "tablePage", category: "list", Component: TablePageDemo },
  { name: "pocket", category: "flow", Component: PocketDemo },
  { name: "panel", category: "flow", Component: PanelDemo },
  { name: "checkIn", category: "flow", Component: CheckInDemo },
  { name: "missionList", category: "flow", Component: MissionListDemo },
  { name: "pool", category: "flow", Component: PoolDemo },
  { name: "stickyCta", category: "flow", Component: StickyCtaDemo },
]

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
