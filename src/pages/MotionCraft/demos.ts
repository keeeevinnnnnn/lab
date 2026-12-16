import AnticipationDemo from "./components/AnticipationDemo"
import CardListDemo from "./components/CardListDemo"
import CategoryTabsDemo from "./components/CategoryTabsDemo"
import CheckInDemo from "./components/CheckInDemo"
import DistanceDemo from "./components/DistanceDemo"
import DurationDemo from "./components/DurationDemo"
import EaseDemo from "./components/EaseDemo"
import FollowThroughDemo from "./components/FollowThroughDemo"
import FrequencyDemo from "./components/FrequencyDemo"
import HoverFillDemo from "./components/HoverFillDemo"
import MissionListDemo from "./components/MissionListDemo"
import PanelDemo from "./components/PanelDemo"
import PocketDemo from "./components/PocketDemo"
import PoolDemo from "./components/PoolDemo"
import PopoverOriginDemo from "./components/PopoverOriginDemo"
import PressDemo from "./components/PressDemo"
import SpringDemo from "./components/SpringDemo"
import StaggerDemo from "./components/StaggerDemo"
import TableEnterDemo from "./components/TableEnterDemo"
import TablePageDemo from "./components/TablePageDemo"
import type { DemoCategory } from "./types"
import type { ComponentType } from "react"

/** 頁面上的 demo 清單，順序即編號 */
// prettier-ignore
export const MOTION_CRAFT_DEMOS: { name: string; category: DemoCategory; Component: ComponentType }[] = [
  { name: "press", category: "feedback", Component: PressDemo },
  { name: "hoverFill", category: "feedback", Component: HoverFillDemo },
  { name: "categoryTabs", category: "feedback", Component: CategoryTabsDemo },
  { name: "popover", category: "feedback", Component: PopoverOriginDemo },
  { name: "duration", category: "feedback", Component: DurationDemo },
  { name: "frequency", category: "feedback", Component: FrequencyDemo },
  { name: "spring", category: "feedback", Component: SpringDemo },
  { name: "distance", category: "feedback", Component: DistanceDemo },
  { name: "anticipation", category: "principle", Component: AnticipationDemo },
  { name: "followThrough", category: "principle", Component: FollowThroughDemo },
  { name: "ease", category: "principle", Component: EaseDemo },
  { name: "stagger", category: "list", Component: StaggerDemo },
  { name: "tableEnter", category: "list", Component: TableEnterDemo },
  { name: "cardList", category: "list", Component: CardListDemo },
  { name: "tablePage", category: "list", Component: TablePageDemo },
  { name: "pocket", category: "flow", Component: PocketDemo },
  { name: "panel", category: "flow", Component: PanelDemo },
  { name: "checkIn", category: "flow", Component: CheckInDemo },
  { name: "missionList", category: "flow", Component: MissionListDemo },
  { name: "pool", category: "flow", Component: PoolDemo },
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
