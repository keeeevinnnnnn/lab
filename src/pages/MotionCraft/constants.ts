import type { ListRecipeKey, TableEnterKey } from "./animations"
import type { CheckInState } from "./components/CheckInStrip/animations"
import type { EaseDemoKey } from "./components/EaseDemo/animations"
import type { DemoCategory, MockRankRow, StickyCtaVariant } from "./types"

/** demo 分類篩選，all 為全部 */
export const DEMO_CATEGORY_TABS: {
  value: DemoCategory | "all"
  label: string
}[] = [
  { value: "all", label: "全部" },
  { value: "list", label: "列表與表格" },
  { value: "flow", label: "狀態與流程" },
]

/** 動效參考站，按用途分組 */
export const MOTION_CRAFT_REFERENCES: {
  group: string
  links: { label: string; url: string; note: string }[]
}[] = [
  {
    group: "優先看",
    links: [
      {
        label: "Emil Kowalski",
        url: "https://emilkowal.ski",
        note: "互動判準的出處，每篇文章都附可按的 demo",
      },
      {
        label: "Sonner",
        url: "https://sonner.emilkowal.ski",
        note: "開源 toast，看退場方向與可打斷",
      },
      {
        label: "Vaul",
        url: "https://vaul.emilkowal.ski",
        note: "開源抽屜，看拖曳與放手",
      },
      {
        label: "Motion Examples",
        url: "https://motion.dev/examples",
        note: "官方範例，layoutId、spring、手勢都能看代碼",
      },
      {
        label: "Rauno Freiberg · Craft",
        url: "https://rauno.me/craft",
        note: "Web Interface Guidelines 作者的互動實驗集",
      },
      {
        label: "Build UI Recipes",
        url: "https://buildui.com/recipes",
        note: "framer-motion 配方，一個配方一段完整代碼",
      },
    ],
  },
  {
    group: "細節拆解",
    links: [
      {
        label: "Jakub Krehel",
        url: "https://jakub.kr",
        note: "專寫動效為什麼感覺對的小細節",
      },
      {
        label: "Benji Taylor · Family Values",
        url: "https://benji.org/family-values",
        note: "Family 錢包的動效哲學",
      },
      {
        label: "Maxime Heckel",
        url: "https://blog.maximeheckel.com",
        note: "framer-motion layout 動畫深度文",
      },
      {
        label: "Josh Comeau · linear()",
        url: "https://www.joshwcomeau.com/animation/linear-timing-function/",
        note: "用 CSS linear() 寫彈簧",
      },
    ],
  },
  {
    group: "準則與原理",
    links: [
      {
        label: "Emil · 7 Practical Animation Tips",
        url: "https://emilkowal.ski/ui/7-practical-animation-tips",
        note: "按壓、彈層起點、時長這幾張卡的出處",
      },
      {
        label: "Emil · You Don't Need Animations",
        url: "https://emilkowal.ski/ui/you-dont-need-animations",
        note: "什麼時候不該動，高頻操作瞬切的出處",
      },
      {
        label: "Vercel · Design Guidelines",
        url: "https://vercel.com/design/guidelines",
        note: "介面準則本體",
      },
      {
        label: "Apple · Animate with springs",
        url: "https://developer.apple.com/videos/play/wwdc2023/10158/",
        note: "spring 只寫 duration 與 bounce 的出處",
      },
      {
        label: "animations.dev",
        url: "https://animations.dev",
        note: "Emil 的動效課，付費",
      },
      {
        label: "Devouring Details",
        url: "https://devouringdetails.com",
        note: "Rauno 的互動設計課，付費",
      },
      {
        label: "Interface Craft",
        url: "https://www.interfacecraft.dev",
        note: "互動設計課，付費",
      },
    ],
  },
  {
    group: "產品與組件庫",
    links: [
      {
        label: "Linear",
        url: "https://linear.app",
        note: "產品級標竿",
      },
      {
        label: "Family",
        url: "https://family.co",
        note: "錢包 App，動效細節的代表作",
      },
      {
        label: "UI Labs",
        url: "https://www.uilabs.dev",
        note: "互動組件實驗",
      },
      {
        label: "60fps",
        url: "https://60fps.design",
        note: "原生 App 動效錄影，只看感覺，不少做法網頁做不到",
      },
    ],
  },
  {
    group: "Motion 組件庫",
    links: [
      {
        label: "Motion Primitives",
        url: "https://motion-primitives.com",
        note: "克制的基礎組件：逐字進場、數字滾動、彈層",
      },
      {
        label: "Animate UI",
        url: "https://animate-ui.com",
        note: "tab、選單、彈窗、數字的動效版",
      },
      {
        label: "Cult UI",
        url: "https://www.cult-ui.com",
        note: "卡片展開、動態島形狀變化",
      },
      {
        label: "Animata",
        url: "https://animata.design",
        note: "卡片、按鈕、文字、列表的小動效",
      },
      {
        label: "Hover.dev",
        url: "https://www.hover.dev",
        note: "按鈕、卡片、導覽的互動效果，部分付費",
      },
      {
        label: "Skiper UI",
        url: "https://skiper-ui.com",
        note: "偏實驗性的互動，部分付費",
      },
      {
        label: "Aceternity UI",
        url: "https://ui.aceternity.com",
        note: "卡片傾斜、文字特效；發光粒子多，挑著用",
      },
      {
        label: "Magic UI",
        url: "https://magicui.design",
        note: "數字滾動、跑馬燈、列表進場；偏花，挑著用",
      },
    ],
  },
  {
    group: "非 Motion，Motion 做得出類似",
    links: [
      {
        label: "React Bits",
        url: "https://www.reactbits.dev",
        note: "文字、卡片、列表可做；WebGL 背景類做不到",
      },
      {
        label: "GSAP Demos",
        url: "https://demos.gsap.com",
        note: "捲動連動、時間軸編排可做；逐字拆分、SVG 變形做不到",
      },
      {
        label: "Number Flow",
        url: "https://number-flow.barvian.me",
        note: "數字換位過渡，對照 RollingAmount",
      },
      {
        label: "21st.dev",
        url: "https://21st.dev",
        note: "社群投稿組件，品質參差，篩用 Motion 寫的",
      },
    ],
  },
]

/** 假活動類別頁籤，第一個是全部 */
export const CATEGORY_TABS: { value: string; label: string }[] = [
  { value: "", label: "All" },
  { value: "slots", label: "Slots" },
  { value: "sports", label: "Sports" },
  { value: "fishing", label: "Fishing" },
]

/**
 * 類別頁籤 PC hover 候選：
 * none → 主站現狀，hover 不變
 * bg → hover 底色加深
 * ring → hover 邊框跑馬燈
 **/
export type CategoryTabsHoverKey = "none" | "bg" | "ring"

/** 類別頁籤 PC hover 候選選項 */
export const CATEGORY_TABS_HOVER_OPTIONS: {
  value: CategoryTabsHoverKey
  label: string
}[] = [
  { value: "none", label: "現狀" },
  { value: "bg", label: "hover 底色" },
  { value: "ring", label: "邊框跑馬燈" },
]

/**
 * 建立與關閉卡片的流程階段：
 * idle → 表單，等按建立
 * loading → 建立中
 * open → 卡片出現並撐滿
 * closing → 卡片縮回並散掉
 **/
export type PocketPhase = "idle" | "loading" | "open" | "closing"

/** 建立中停留多久 ms */
export const POCKET_CREATE_DELAY_MS = 600

/** 卡片內假列表 */
export const POCKET_ROWS = ["Link a card", "Recurring transfer"]

/** 彈層假選單 */
export const POPOVER_MENU_ITEMS = ["Deposit", "Withdraw", "Transaction"]

/** 下拉假選項 */
export const DROPDOWN_OPTIONS = [
  "Today",
  "Yesterday",
  "Last 7 days",
  "Last 30 days",
]

/** 高頻選中列 */
export const FREQUENCY_OPTIONS = [
  "All games",
  "Slots",
  "Live casino",
  "Sports",
  "Lottery",
]

/** 列表 stagger 假卡片 */
export const STAGGER_CARD_LABELS = [
  "Sweet Bonanza",
  "Gates of Olympus",
  "Starlight Princess",
  "Sugar Rush",
  "Big Bass Bonanza",
]

/** spring 對照格位 */
export const SPRING_TRACK_SLOTS = [0, 1, 2, 3]

/** spring 彈性選項 */
export const SPRING_BOUNCE_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: "bounce 0" },
  { value: 0.15, label: "bounce 0.15" },
  { value: 0.3, label: "bounce 0.3" },
]

/** 距離對照格位 */
export const DISTANCE_TRACK_SLOTS = [0, 1, 2, 3, 4, 5]

/** 卡片列表假任務卡 */
// prettier-ignore
export const LIST_DEMO_CARDS: { level: number; progress: number; reward: string }[] = [
  { level: 1, progress: 100, reward: "₱50" },
  { level: 2, progress: 72, reward: "₱120" },
  { level: 3, progress: 40, reward: "₱300" },
  { level: 4, progress: 15, reward: "₱800" },
  { level: 5, progress: 0, reward: "₱2,000" },
]

/** 卡片列表長列表：示範 30 張時的接續展開，等級接著往下編 */
export const LIST_DEMO_CARDS_LONG = [
  ...LIST_DEMO_CARDS,
  ...Array.from({ length: 25 }, (_, index) => ({
    level: index + 6,
    progress: 0,
    reward: `₱${(index + 6) * 500}`,
  })),
]

/** 卡片列表張數選項 */
export const LIST_COUNT_OPTIONS: { value: number; label: string }[] = [
  { value: 5, label: "5 張" },
  { value: 30, label: "30 張" },
]

/** 曲線對照的曲線選項 */
export const EASE_DEMO_OPTIONS: { value: EaseDemoKey; label: string }[] = [
  { value: "power2Out", label: "power2Out" },
  { value: "power3Out", label: "power3Out" },
  { value: "power4Out", label: "power4Out" },
  { value: "expoOut", label: "expoOut" },
  { value: "backOut", label: "backOut" },
]

/** 曲線對照的時長選項（秒） */
export const EASE_DEMO_DURATION_OPTIONS: { value: number; label: string }[] = [
  { value: 0.4, label: "0.4s" },
  { value: 0.8, label: "0.8s" },
  { value: 1.2, label: "1.2s" },
]

/** 曲線對照的慢放倍率 */
export const EASE_DEMO_SLOW = 3

/** 簽到抽獎的獎品 */
export type CheckInPrize = { id: string; icon: string; label: string }

/** 九宮格 9 格獎品，DOM 序（左上 → 右下），照 Figma「H5-签到抽奖1」 */
// prettier-ignore
export const CHECKIN_PRIZES: CheckInPrize[] = [
  { id: "p5", icon: "🪙", label: "₱5" },
  { id: "pts50", icon: "⭐", label: "50 PTS" },
  { id: "freeSpin", icon: "🎰", label: "Free Spin x1" },
  { id: "deposit10", icon: "🎫", label: "Deposit +10%" },
  { id: "golden1", icon: "🎟️", label: "Golden Draw x1" },
  { id: "p20", icon: "🪙", label: "₱20" },
  { id: "pts300", icon: "⭐", label: "300 PTS" },
  { id: "golden2", icon: "🎟️", label: "Golden Draw x2" },
  { id: "p100", icon: "💰", label: "₱100" },
]

/** 假簽到進程 14 天，今天是第 5 天 */
// prettier-ignore
export const CHECKIN_DAYS: { day: number; state: CheckInState }[] = [
  { day: 1, state: "signed" },
  { day: 2, state: "signed" },
  { day: 3, state: "signed" },
  { day: 4, state: "signed" },
  { day: 5, state: "today" },
  { day: 6, state: "future" },
  { day: 7, state: "future" },
  { day: 8, state: "future" },
  { day: 9, state: "future" },
  { day: 10, state: "future" },
  { day: 11, state: "future" },
  { day: 12, state: "future" },
  { day: 13, state: "future" },
  { day: 14, state: "future" },
]

/** 今天的列序 */
export const CHECKIN_TODAY_INDEX = CHECKIN_DAYS.findIndex(
  (day) => day.state === "today",
)

/** 今天是第幾天 */
export const CHECKIN_TODAY_DAY = CHECKIN_DAYS[CHECKIN_TODAY_INDEX]?.day ?? 1

/** 獎池九宮格的九格獎品，格序按列優先 */
// prettier-ignore
export const POOL_PRIZES: CheckInPrize[] = [
  { id: "p100", icon: "🪙", label: "₱100" },
  { id: "gift", icon: "🎁", label: "Gift" },
  { id: "parol", icon: "⭐", label: "Parol" },
  { id: "bell", icon: "🔔", label: "Bell" },
  { id: "p500", icon: "💎", label: "₱500" },
  { id: "candy", icon: "🍬", label: "Candy" },
  { id: "sock", icon: "🧦", label: "Sock" },
  { id: "p50", icon: "💰", label: "₱50" },
  { id: "tree", icon: "🎄", label: "Tree" },
]

/** 九宮格一次抽幾次的選項 */
export const POOL_DRAW_OPTIONS = [1, 5, 10]

/** 一次抽獎的結果：抽到的獎與次數 */
export type PoolDrawResult = { prize: CheckInPrize; count: number }

/** 假獎池列表：後端回幾個就 map 幾個，每個帶自己的九格獎品 */
export const POOL_LIST: {
  id: number
  name: string
  cost: number
  prizes: CheckInPrize[]
}[] = [
  { id: 1, name: "Pool 1", cost: 1, prizes: POOL_PRIZES },
  { id: 2, name: "Pool 2", cost: 5, prizes: POOL_PRIZES },
  { id: 3, name: "Pool 3", cost: 10, prizes: POOL_PRIZES },
]

/** 卡片列表候選選項 */
export const LIST_RECIPE_OPTIONS: { value: ListRecipeKey; label: string }[] = [
  { value: "deal", label: "疊牌攤開" },
  { value: "follow", label: "跟隨重疊" },
]

/** 假排行榜兩頁，每頁 7 列 */
// prettier-ignore
export const TABLE_DEMO_PAGES: MockRankRow[][] = [
  [
    { rank: 1, account: "ka***88", bet: 98400, reward: "₱3,000" },
    { rank: 2, account: "lu***07", bet: 61200, reward: "₱1,800" },
    { rank: 3, account: "ma***21", bet: 8750, reward: "₱1,000" },
    { rank: 4, account: "je***99", bet: 6420, reward: "₱600" },
    { rank: 5, account: "ro***13", bet: 3180, reward: "₱400" },
    { rank: 6, account: "an***56", bet: 940, reward: "₱300" },
    { rank: 7, account: "mi***02", bet: 615, reward: "₱200" },
  ],
  [
    { rank: 8, account: "da***34", bet: 580, reward: "₱150" },
    { rank: 9, account: "pa***71", bet: 512, reward: "₱120" },
    { rank: 10, account: "ch***45", bet: 470, reward: "₱100" },
    { rank: 11, account: "el***19", bet: 398, reward: "₱80" },
    { rank: 12, account: "ri***83", bet: 345, reward: "₱60" },
    { rank: 13, account: "jo***60", bet: 260, reward: "₱50" },
    { rank: 14, account: "be***27", bet: 188, reward: "₱40" },
  ],
]

/** 假排行榜自己那列 */
export const TABLE_DEMO_SELF: MockRankRow = {
  rank: 23,
  account: "Myself",
  bet: 120,
  reward: "--",
}

/** 表格進場候選選項 */
export const TABLE_ENTER_OPTIONS: { value: TableEnterKey; label: string }[] = [
  { value: "rows", label: "A 逐列顯影" },
  { value: "blind", label: "B 捲簾拉下" },
  { value: "roll", label: "C 數值接力" },
  { value: "blindRoll", label: "D 捲簾 + 數值" },
]

/** 舊連結上指定卡片的參數名，現在只用來轉到單件頁 */
export const MOTION_CRAFT_CARD_PARAM = "card"

/** 網址上指定版本的參數名 */
export const MOTION_CRAFT_VARIANT_PARAM = "v"

/** 單件頁的路由，有版本就帶上 */
export const getMotionCraftCardPath = (name: string, variant?: string | null) =>
  `/card/${name}${variant ? `?${MOTION_CRAFT_VARIANT_PARAM}=${variant}` : ""}`

/** 某一張卡片的完整網址，打開是單件頁 */
export const getMotionCraftCardUrl = (name: string, variant?: string) =>
  `${window.location.origin}${window.location.pathname}#${getMotionCraftCardPath(name, variant)}`

/** 對照頁入口的三顆圓點各離線多高（px） */
export const DETAIL_ENTRY_DOTS = [-2, -9, -5]

/** 對照頁的路由，把同一件的幾種做法放在一起比 */
export const getMotionCraftDetailPath = (name: string) => `/card/${name}/detail`

/** 對照頁的完整網址，query 是目前選的做法、條件與時刻 */
export const getMotionCraftDetailUrl = (
  name: string,
  query: Record<string, string>,
) =>
  `${window.location.origin}${window.location.pathname}#${getMotionCraftDetailPath(name)}?${new URLSearchParams(query)}`

/** 點索引跳到別件時，超過這個距離就先直接切到附近，只捲最後一小段 */
export const MOTION_CRAFT_JUMP_NEAR = 480

/** 目前這一件露在畫面裡的部分低於這個比例才換下一件（跟它自己的高度、視窗高度取小的那個比） */
export const MOTION_CRAFT_HOLD_RATIO = 0.4

/**
 * 捲動後目前該是哪一件。
 * 目前這一件還佔著畫面就不換，剩不到四成才換。
 * 換給誰：還佔著畫面的幾件裡，離目前這一件最近的那一件。
 * 不挑露出最多的：矮的那件後面接一件高的時，高的露出比較多，矮的會被跳過
 */
export const pickMotionCraftActive = (
  rows: { name: string; top: number; bottom: number }[],
  current: string,
  viewportHeight: number,
) => {
  const shown = (row: { top: number; bottom: number }) =>
    Math.max(0, Math.min(row.bottom, viewportHeight) - Math.max(row.top, 0))
  // 還佔著畫面：露出夠多，而且頂端沒有掉到畫面下方四成裡
  // 後面那個條件是給很高的視窗：矮的幾件整個都在畫面裡，只看露出多少的話往回捲時永遠不會放手
  const isHeld = (row: { top: number; bottom: number }) =>
    shown(row) >=
      Math.min(viewportHeight, row.bottom - row.top) *
        MOTION_CRAFT_HOLD_RATIO &&
    row.top <= viewportHeight * (1 - MOTION_CRAFT_HOLD_RATIO)
  const index = rows.findIndex((row) => row.name === current)
  if (index >= 0 && isHeld(rows[index])) return current
  const nearest = rows
    .map((row, order) => ({ row, distance: Math.abs(order - index) }))
    .filter(({ row }) => isHeld(row))
    .sort((a, b) => a.distance - b.distance)[0]
  if (nearest) return nearest.row.name
  // 沒有任何一件佔到四成（視窗很矮）→ 退回露出最多的
  return rows.reduce(
    (best, row) => (shown(row) > shown(best) ? row : best),
    rows[0] ?? { name: current, top: 0, bottom: 0 },
  ).name
}

/** 點索引後多久還沒收到捲動結束，就當作到了（毫秒） */
export const MOTION_CRAFT_JUMP_TIMEOUT_MS = 1200

/** 索引相鄰兩項的間距：項高 56 + 間隔 4，樣式檔的數字要一起改 */
export const MOTION_CRAFT_INDEX_STEP = 60

/** 複製後提示停留多久（毫秒） */
export const DEMO_CARD_COPIED_MS = 1600

/** 懸底按鈕的五種做法 */
// prettier-ignore
export const STICKY_CTA_OPTIONS: { value: StickyCtaVariant; label: string; note: string }[] = [
  { value: "bar", label: "A 實心底欄", note: "內容只在底欄上方捲動，不會跑到按鈕後面" },
  { value: "fade", label: "B 漸層底欄", note: "半透明底蓋在內容上，內容淡進底欄裡" },
  { value: "glass", label: "C 毛玻璃按鈕", note: "沒有底欄，內容從按鈕後面滑過去" },
  { value: "glassUp", label: "D 往回滑才出現", note: "往下看時按鈕收起，往回滑或到底才出現" },
  { value: "inline", label: "E 頁內按鈕接手", note: "頁面裡那顆滑出畫面後，懸底的才出現" },
]

/** 懸底按鈕假頁面的七天獎勵 */
// prettier-ignore
export const STICKY_CTA_DAYS: { day: number; credit: number; points: number }[] = [
  { day: 1, credit: 50, points: 50 },
  { day: 2, credit: 50, points: 50 },
  { day: 3, credit: 80, points: 80 },
  { day: 4, credit: 100, points: 100 },
  { day: 5, credit: 120, points: 120 },
  { day: 6, credit: 150, points: 150 },
  { day: 7, credit: 200, points: 200 },
]

/** 捲動超過這個距離才算換方向（px） */
export const STICKY_CTA_SCROLL_THRESHOLD = 6

/** 換頁假載入時長（ms） */
export const TABLE_PAGE_LOADING_MS = 500

/**
 * 任務卡按鈕狀態：
 * claim → 可領取
 * progress → 進行中，去投注
 * claimed → 已領取
 **/
export type MissionButtonStatus = "claim" | "progress" | "claimed"

/** 聖誕任務列表一張卡：等級、任務名、是否充值任務（否則投注任務）、完成次數、當前 / 目標、彩金、PAROL、按鈕狀態 */
export type ChristmasMission = {
  level: number
  title: string
  isTopUp: boolean
  timesCompleted: number
  current: number
  target: number
  cash: number
  parol: number
  buttonStatus: MissionButtonStatus
}

/** 聖誕任務列表示範資料，模擬接口回的 12 個等級，充值任務與投注任務交錯 */
// prettier-ignore
export const CHRISTMAS_MISSIONS: ChristmasMission[] = [
  { level: 1, title: "Top-up Mission", isTopUp: true, timesCompleted: 3, current: 200, target: 200, cash: 5, parol: 1, buttonStatus: "claimed" },
  { level: 2, title: "Bet Mission", isTopUp: false, timesCompleted: 2, current: 500, target: 500, cash: 8, parol: 1, buttonStatus: "claimed" },
  { level: 3, title: "Christmas Sparks", isTopUp: false, timesCompleted: 2, current: 1000, target: 1000, cash: 10, parol: 1, buttonStatus: "claim" },
  { level: 4, title: "Snow Top-up", isTopUp: true, timesCompleted: 1, current: 1800, target: 2000, cash: 15, parol: 1, buttonStatus: "progress" },
  { level: 5, title: "Candy Cane Run", isTopUp: false, timesCompleted: 1, current: 3650, target: 5000, cash: 20, parol: 2, buttonStatus: "progress" },
  { level: 6, title: "Reindeer Dash", isTopUp: false, timesCompleted: 0, current: 4200, target: 8000, cash: 30, parol: 2, buttonStatus: "progress" },
  { level: 7, title: "Sleigh Top-up", isTopUp: true, timesCompleted: 0, current: 2500, target: 12000, cash: 50, parol: 2, buttonStatus: "progress" },
  { level: 8, title: "Jingle Jackpot", isTopUp: false, timesCompleted: 0, current: 800, target: 20000, cash: 80, parol: 3, buttonStatus: "progress" },
  { level: 9, title: "Frosty Fortune", isTopUp: false, timesCompleted: 0, current: 0, target: 30000, cash: 120, parol: 3, buttonStatus: "progress" },
  { level: 10, title: "Mistletoe Top-up", isTopUp: true, timesCompleted: 0, current: 0, target: 50000, cash: 200, parol: 4, buttonStatus: "progress" },
  { level: 11, title: "Northern Lights", isTopUp: false, timesCompleted: 0, current: 0, target: 80000, cash: 350, parol: 5, buttonStatus: "progress" },
  { level: 12, title: "Santa's Vault", isTopUp: false, timesCompleted: 0, current: 0, target: 120000, cash: 500, parol: 6, buttonStatus: "progress" },
]

/** 聖誕循環任務：投注每滿 target 得 parolPerCycle 顆 PAROL，可重複；initialBet 是示範的累計投注 */
export const CHRISTMAS_CYCLE = {
  title: "Christmas Sparks",
  target: 5000,
  parolPerCycle: 1,
  initialBet: 13650,
}

/** 模擬投注一次加多少 */
export const CYCLE_BET_STEP = 1500

/** 看板初始值：今日已領彩金、PAROL 總量 */
export const CHRISTMAS_BOARD_INITIAL = { cash: 3, parol: 2 }

/** 面板互換 tab，value 即面板序號 */
export const PANEL_TABS: { value: number; label: string }[] = [
  { value: 0, label: "Overview" },
  { value: 1, label: "Rewards" },
  { value: 2, label: "History" },
]
