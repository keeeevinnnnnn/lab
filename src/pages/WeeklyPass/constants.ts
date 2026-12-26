import type {
  WeeklyPassAdmin,
  WeeklyPassCard,
  WeeklyPassDaily,
  WeeklyPassDay,
  WeeklyPassDayLook,
  WeeklyPassPage,
  WeeklyPassParts,
  WeeklyPassPrize,
  WeeklyPassResult,
  WeeklyPassReward,
  WeeklyPassSceneKey,
  WeeklyPassState,
} from "./types"
import type { SpecBookGroup } from "@/components/SpecBook/types"

/** 示意用的 VIP 等級 */
export const WEEKLY_PASS_VIP = 2

/** 示意用的充值要求 */
export const WEEKLY_PASS_DEPOSIT = 500

/** 七天的天數 */
export const WEEKLY_PASS_DAYS = [1, 2, 3, 4, 5, 6, 7]

/** 獎勵圖示上的字，五種獎勵類型各一個 */
export const WEEKLY_PASS_ICON_TEXT: Record<WeeklyPassReward, string> = {
  cash: "₱",
  points: "P",
  spin: "S",
  coupon: "%",
  bet: "B",
}

/** 示意用的七天獎勵 */
// prettier-ignore
export const WEEKLY_PASS_REWARDS: WeeklyPassDay[] = [
  { checkin: { type: "cash", text: "₱50 E-Credits" }, task: { type: "spin", text: "Lucky Spins" }, goal: 100 },
  { checkin: { type: "cash", text: "₱50 E-Credits" }, task: { type: "spin", text: "Lucky Spins" }, goal: 100 },
  { checkin: { type: "cash", text: "₱80 E-Credits" }, task: { type: "spin", text: "Star Spins" }, goal: 200 },
  { checkin: { type: "cash", text: "₱100 E-Credits" }, task: { type: "spin", text: "Star Spins" }, goal: 200 },
  { checkin: { type: "cash", text: "₱120 E-Credits" }, task: { type: "points", text: "300 Points" }, goal: 300 },
  { checkin: { type: "cash", text: "₱150 E-Credits" }, task: { type: "points", text: "300 Points" }, goal: 300 },
  { checkin: { type: "cash", text: "₱200 E-Credits" }, task: { type: "spin", text: "Golden Spins" }, goal: 500 },
]

/** 示意用的兩個七日大獎 */
export const WEEKLY_PASS_GRAND: Record<"checkin" | "task", WeeklyPassPrize> = {
  checkin: { type: "cash", text: "₱500 E-Credits" },
  task: { type: "spin", text: "Star Free Spins" },
}

/** 名稱很長的券，看換行用 */
export const WEEKLY_PASS_LONG: Record<
  "checkin" | "task" | "grandCheckin" | "grandTask",
  WeeklyPassPrize
> = {
  checkin: { type: "spin", text: "Lucky Spin Bonus" },
  task: { type: "spin", text: "Star Free Spins Coupon" },
  grandCheckin: { type: "spin", text: "Star Free Spins Coupon" },
  grandTask: { type: "coupon", text: "Weekly Pass 20% Deposit Bonus Coupon" },
}

/** General Mechanics 的示意條文，正式條文以設計稿為準 */
// prettier-ignore
export const WEEKLY_PASS_MECHANICS = [
  ["Event Period:", "01/01/2027 00:00:00 - 01/31/2027 23:59:59"],
  ["Activation & Pass Validity:", "Make a single qualifying deposit on this page to activate your Weekly Pass. Each pass is valid for 7 consecutive days."],
  ["Purchase Eligibility:", "Players can only hold one (1) active pass at a time, based on the VIP level upon activation."],
  ["Daily Check-in Rewards:", "Log in each day to receive your daily check-in reward, plus a bonus for completing all 7 days."],
  ["Daily Mission Rewards:", "Complete the daily mission to receive your daily bonus, plus an extra bonus for completing all 7 days."],
  ["Strict Daily Expiry & Reset:", "All daily check-ins and missions reset at 23:59:59 every day."],
  ["Turnover Requirement:", "All bonuses are subject to a 3x turnover requirement before withdrawal."],
]

/** Rules Modal 的示意條文，正式條文以設計稿為準 */
export const WEEKLY_PASS_TERMS = [
  "The promotion applies to selected game categories.",
  "Rewards earned are non-transferable and cannot be exchanged for other items or credits.",
  "In the event of suspected fraudulent or suspicious activities, the platform reserves the right to close the player's account.",
  "The platform retains the right to modify or terminate this promotion without prior notice.",
]

/** 充值頁的渠道分類 */
export const WEEKLY_PASS_PAY_TABS = ["Hot", "QR", "Bank Transfer", "E-wallet"]

/** 充值頁的示意渠道 */
export const WEEKLY_PASS_PAY_METHODS = ["E-Wallet A", "QR Pay", "Bank A"]

/** 充值頁照既有會有、周卡模式不顯示的快捷金額 */
export const WEEKLY_PASS_QUICK_AMOUNTS = ["+ 10", "+ 50", "+ 100", "+ 500"]

/** 後台的 VIP 等級頁籤 */
// prettier-ignore
export const WEEKLY_PASS_LEVELS = ["VIP0", "VIP1", "VIP2", "VIP3", "VIP4", "VIP5", "VIP6", "VIP7", "VIP8", "VIP9", "VIP10"]

/** 示意：站上只開到 VIP4，後面的等級在會員等級選單裡反灰 */
export const WEEKLY_PASS_OPEN_LEVEL_COUNT = 5

/** 後台示意畫面的設計寬度 */
export const WEEKLY_PASS_ADMIN_WIDTH = 680

/** 後台消息推送彈窗的欄位 */
// prettier-ignore
export const WEEKLY_PASS_MESSAGE_FIELDS = [
  { label: "消息類型", value: "Join Reminder", hint: "觸發條件：符合參與對象 + 尚未購買周卡", isNew: true, isRequired: true },
  { label: "選擇活動", value: "周卡活動 2027-01", hint: "", isNew: true, isRequired: true },
  { label: "消息標題", value: "{ActivityName}", hint: "最多 50 字，可還原模板默認值", isNew: false, isRequired: true },
  { label: "消息內容", value: "Get your Weekly Bonus Pass and enjoy 7 days of daily rewards.", hint: "最多 1000 字，由運營填", isNew: false, isRequired: true },
  { label: "按鈕跳轉鏈接", value: "/activity/weekly-pass", hint: "相對路徑，留空就不顯示按鈕", isNew: false, isRequired: false },
]

/** 持卡頁示意的起點：第 4 天，前三天都拿齊，今天的充值任務做到一半 */
const CARD: WeeklyPassCard = {
  today: 4,
  view: 4,
  missedCheckin: [],
  missedTask: [],
  taskKind: "deposit",
  isTaskDone: false,
  isGrandIn: false,
  isLongName: false,
}

/** 每日獎勵彈窗示意的起點：第 4 天 */
const DAILY: WeeklyPassDaily = {
  day: 4,
  missed: [],
  hasCheckinGrand: false,
  hasTaskGrandChance: false,
  isTaskDone: false,
  isLongName: false,
}

/** 每日獎勵彈窗上的鈕都去哪 */
const DAILY_TAPS = { Details: "pass", "✕": "home" } as const

/** 購買頁示意的起點 */
// prettier-ignore
const BUY: WeeklyPassState = { page: "buy", caption: "購買頁：只顯示會員自己 VIP 等級的方案。點左邊任一列看那一條的畫面，手機上的鈕也點得動。", taps: { "Get Pass": "pay", Rules: "rules" } }

/** 持卡頁畫面的起點 */
// prettier-ignore
const PASS: WeeklyPassState = { page: "pass", card: CARD, caption: "持卡頁：第 4 天，今天的充值任務做到一半。", taps: { "Day 2": "passViewPast", "Day 6": "passViewFuture" } }

/** 後台步驟 4 畫面的起點 */
// prettier-ignore
const ADM4: WeeklyPassState = { page: "admin", admin: "step4", caption: "後台步驟 4：VIP 等級頁籤，一個等級一份配置。藍框是本期新增或調整的地方。" }

/** 每一個情境的畫面狀態 */
// prettier-ignore
const STATES: Record<WeeklyPassSceneKey, WeeklyPassState> = {
  buy: BUY,
  buyBanner: { ...BUY, focus: "banner" },
  buyPlan: { ...BUY, focus: "plan" },
  buyPreview: { ...BUY, focus: "preview" },
  buyGrand: { ...BUY, focus: "grand" },
  buyProcessing: { page: "buy", isProcessing: true, caption: "支付中：購買頁的按鈕變成 Processing…、不能按。", note: "結果回來後自動變成持卡頁，或恢復可按。" },
  buyMechanics: { page: "buy", focus: "mechanics", caption: "購買頁最下面的 General Mechanics，條文是示意。", taps: { "Get Pass": "pay", Rules: "rules" } },
  msg: { page: "msg", caption: "沒購買的會員在消息中心收到一封站內信。", taps: { "View Details": "buy" } },
  pay: { page: "pay", coupon: "hidden", caption: "從購買頁進來的充值頁：只留充值渠道，金額固定。", taps: { Submit: "passDay1", 返回: "payLeave" }, note: "充值成功入賬就拿到周卡，活動頁變成持卡頁。" },
  payLeave: { page: "pay", coupon: "hidden", dialog: "leave", caption: "還沒付款就要離開：先彈離開提醒彈窗。", taps: { "Continue Deposit": "pay", "✕": "buy" } },
  passDay1: { page: "pass", card: { ...CARD, today: 1, view: 1, isTaskDone: true }, caption: "充值成功：周卡激活，Day 1 簽到獎勵入賬；這筆充值也算進 Day 1 的充值任務。", note: "每日獎勵彈窗等會員進到首頁時才彈。" },
  pass: PASS,
  passBanner: { ...PASS, focus: "banner" },
  passInfo: { ...PASS, focus: "info" },
  passGrand: { ...PASS, focus: "grand" },
  passDays: { page: "pass", card: { ...CARD, missedTask: [3] }, focus: "days", caption: "天數列：Day 3 沒完成任務，那一格換成橘色 !。", taps: { "Day 3": "passViewMissed" } },
  passCheckin: { ...PASS, focus: "checkin" },
  passTask: { ...PASS, focus: "task" },
  passMechanics: { ...PASS, focus: "mechanics" },
  passBet: { page: "pass", card: { ...CARD, taskKind: "bet" }, caption: "今天的任務是投注，還沒完成：按鈕是 Play Now。" },
  passTaskDone: { page: "pass", card: { ...CARD, isTaskDone: true }, caption: "今天的任務完成：按鈕換成 ✓ Credited，進度條不顯示。" },
  passMissTask: { page: "pass", card: { ...CARD, missedTask: [3] }, caption: "Day 3 沒完成任務：任務大獎那一格變灰。", taps: { "Day 3": "passViewMissed" } },
  passMissCheckin: { page: "pass", card: { ...CARD, missedCheckin: [2], missedTask: [] }, caption: "Day 2 沒登錄：簽到大獎那一格變灰。" },
  passMissBoth: { page: "pass", card: { ...CARD, missedCheckin: [2], missedTask: [3] }, caption: "簽到、任務各漏一天：兩格都變灰，版面不變。" },
  passViewPast: { page: "pass", card: { ...CARD, view: 2 }, caption: "點過去的 Day 2：看那一天的獎勵，只能看。", taps: { "Day 4": "pass", "Day 6": "passViewFuture" } },
  passViewMissed: { page: "pass", card: { ...CARD, view: 3, missedTask: [3] }, caption: "點錯過的 Day 3：沒拿到的那一份寫 Missed、內容變灰。", taps: { "Day 4": "passMissTask" } },
  passViewFuture: { page: "pass", card: { ...CARD, view: 6 }, caption: "點還沒到的 Day 6：看那一天的獎勵，進度是 0。", taps: { "Day 4": "pass", "Day 2": "passViewPast" } },
  passDay7: { page: "pass", card: { ...CARD, today: 7, view: 7 }, caption: "第 7 天：前六天都拿齊，今天的任務還沒完成。" },
  passGrandIn: { page: "pass", card: { ...CARD, today: 7, view: 7, isTaskDone: true, isGrandIn: true }, caption: "Day 7 大獎入賬後：兩格的 n / 7 換成 ✓ Credited。" },
  passLongName: { page: "pass", card: { ...CARD, isLongName: true }, caption: "獎勵是券：只寫券名稱，太長就換行。" },
  home: { page: "home", caption: "首頁：關掉彈窗後留在這裡。兩個獎勵彈窗都只在首頁彈。" },
  popDaily: { page: "home", dialog: "daily", daily: DAILY, caption: "每日獎勵彈窗（Day 1～6）：簽到獎勵入賬後，在首頁中間彈。", taps: DAILY_TAPS },
  popDay1: { page: "home", dialog: "daily", toast: "task", daily: { ...DAILY, day: 1, isTaskDone: true }, caption: "Day 1 買卡那筆充值同時完成了當天任務：兩個彈窗一起出現。", taps: { Details: "passDay1", "✕": "home" } },
  pop7Both: { page: "home", dialog: "daily", daily: { ...DAILY, day: 7, hasCheckinGrand: true, hasTaskGrandChance: true }, caption: "Day 7：拿到簽到大獎，任務大獎還有機會。", taps: { Details: "passDay7", "✕": "home" } },
  pop7Checkin: { page: "home", dialog: "daily", daily: { ...DAILY, day: 7, missed: [3], hasCheckinGrand: true }, caption: "Day 7：拿到簽到大獎，任務大獎沒機會了。", taps: DAILY_TAPS },
  pop7Task: { page: "home", dialog: "daily", daily: { ...DAILY, day: 7, missed: [2], hasTaskGrandChance: true }, caption: "Day 7：沒拿到簽到大獎，任務大獎還有機會。", taps: DAILY_TAPS },
  pop7None: { page: "home", dialog: "daily", daily: { ...DAILY, day: 7, missed: [2] }, caption: "Day 7：兩個大獎都沒有，跟 Day 1～6 一樣。", taps: DAILY_TAPS },
  popLongName: { page: "home", dialog: "daily", daily: { ...DAILY, day: 7, hasCheckinGrand: true, hasTaskGrandChance: true, isLongName: true }, caption: "獎勵名稱太長：換行，右邊的 ✓ Credited 與按鈕大小不變。", taps: DAILY_TAPS },
  toastTask: { page: "home", toast: "task", caption: "任務獎勵頂部彈窗：完成當天任務後，在首頁最上方出現。", note: "停留 3 秒後自動消失，也可以提前點 ✕ 關閉。" },
  toastGrand: { page: "home", toast: "grand", caption: "Day 7 拿到任務大獎：說明多一句任務大獎。", note: "停留 3 秒後自動消失，也可以提前點 ✕ 關閉。" },
  rules: { page: "buy", dialog: "rules", caption: "Rules Modal：購買頁、持卡頁開的是同一個，條文是示意。", taps: { "✕": "buy" } },
  cpn: { page: "pay", coupon: "pass", caption: "優惠券方案（提案）：進來時周卡券已經勾好，金額固定。", taps: { More: "cpnMore", 勾選框: "cpnNone", 返回: "payLeave" } },
  cpnMore: { page: "pay", coupon: "more", caption: "優惠券方案（提案）：點 More，周卡券排第一張。", taps: { "14% Bonus": "cpnOther", "Weekly Pass": "cpn" } },
  cpnOther: { page: "pay", coupon: "other", caption: "優惠券方案（提案）：改勾別張券，金額變回可以改。", taps: { More: "cpnMore", 勾選框: "cpnNone" }, note: "這筆充值照那張券既有的規則算，不拿周卡。" },
  cpnNone: { page: "pay", coupon: "none", caption: "優惠券方案（提案）：都不勾，是一筆不用券的一般充值。", taps: { More: "cpnMore", 勾選框: "cpn" } },
  adm3: { page: "admin", admin: "step3", caption: "後台步驟 3：會員等級預設全選，可以點開勾選；特權開關沒開的等級反灰。" },
  adm4: ADM4,
  adm4Level: { ...ADM4, adminFocus: "level" },
  adm4Tabs: { ...ADM4, adminFocus: "tabs" },
  adm4Deposit: { ...ADM4, adminFocus: "deposit" },
  adm4Deduct: { ...ADM4, adminFocus: "deduct" },
  adm4Pair: { ...ADM4, adminFocus: "pair" },
  adm4Rewards: { ...ADM4, adminFocus: "rewards" },
  adm4Grand: { ...ADM4, adminFocus: "grand" },
  adm4GrandCheckin: { ...ADM4, adminFocus: "grandCheckin" },
  adm4GrandTask: { ...ADM4, adminFocus: "grandTask" },
  adm4Common: { ...ADM4, adminFocus: "common" },
  adm4Remind: { ...ADM4, adminFocus: "remind" },
  adm4Claim: { ...ADM4, adminFocus: "claim" },
  adm4Apply: { page: "admin", admin: "step4Apply", caption: "勾了「套用至其他等級」：VIP1～VIP10 整套照 VIP0，灰掉不能改。" },
  adm4Error: { page: "admin", admin: "step4Error", caption: "扣除金額大於充值要求：點下一步時擋下。" },
  adm6: { page: "admin", admin: "step6", caption: "後台步驟 6：卡型獎勵摘要列出每個參加的 VIP 等級，領取方式改成兩項。" },
  admMsg: { page: "admin", admin: "message", caption: "消息推送 › 活動消息 › 新增設定：消息類型多一個 Join Reminder。" },
}

/** 每個分類標題下的一句 */
export const WEEKLY_PASS_GROUPS: Record<string, SpecBookGroup> = {
  前端: { lead: "會員看得到的每一個畫面：一個畫面一章，規則掛在畫面旁邊。" },
  後端: { lead: "管理後台的每一個畫面：運營怎麼配置、怎麼查。" },
  整理稿: {
    lead: "這一區是我們整理的，不是規格：缺口、先定的做法、要誰點頭。定了就寫回上面，這裡的條目跟著消掉。",
    isNotes: true,
  },
}

/** 進頁面時的情境 */
export const WEEKLY_PASS_DEFAULT_SCENE: WeeklyPassSceneKey = "buy"

/** 可以切過去的畫面，都從規格內容點過去，不放進欄頭 */
export const WEEKLY_PASS_SCENES = Object.entries(STATES).map(
  ([value, state]) => ({
    value: value as WeeklyPassSceneKey,
    label: state.caption,
    isHidden: true as const,
  }),
)

/** 有「畫面由上到下」那張表的頁：每一塊畫成手機框外的標註 */
// prettier-ignore
export const WEEKLY_PASS_PARTS: Partial<Record<WeeklyPassPage, WeeklyPassParts>> = {
  buy: {
    no: "4.2.1",
    items: [
      { value: "banner", label: "頂部 Banner", scene: "buyBanner" },
      { value: "plan", label: "方案卡", scene: "buyPlan" },
      { value: "preview", label: "7 天獎勵預覽", scene: "buyPreview" },
      { value: "grand", label: "Day 7 大獎", scene: "buyGrand" },
      { value: "mechanics", label: "GENERAL MECHANICS", scene: "buyMechanics" },
    ],
  },
  pass: {
    no: "4.4.1",
    items: [
      { value: "banner", label: "頂部 Banner", scene: "passBanner" },
      { value: "info", label: "卡片信息", scene: "passInfo" },
      { value: "grand", label: "Day 7 大獎", scene: "passGrand" },
      { value: "days", label: "天數列", scene: "passDays" },
      { value: "checkin", label: "簽到卡", scene: "passCheckin" },
      { value: "task", label: "任務卡", scene: "passTask" },
      { value: "mechanics", label: "GENERAL MECHANICS", scene: "passMechanics" },
    ],
  },
}

/** 框外標註一格的高度 */
export const WEEKLY_PASS_CALLOUT_STEP = 26

/** 取某個情境的畫面狀態 */
export const getWeeklyPassState = (value: WeeklyPassSceneKey) => STATES[value]

/**
 * 天數列某一格長怎樣。
 * 用在持卡頁與每日獎勵彈窗的天數列（DayStrip）
 */
export const getWeeklyPassDayLook = (
  day: number,
  today: number,
  missed: number[],
): WeeklyPassDayLook => {
  if (day === today) return "today"
  if (day > today) return day === 7 ? "gold" : "future"
  return missed.includes(day) ? "missed" : "ok"
}

/**
 * Day 7 大獎兩格各自的進度：已完成天數，與是不是已經拿不到。
 * 用在持卡頁的 Day 7 大獎（PassPage）
 */
export const getWeeklyPassGrand = (card: WeeklyPassCard) => ({
  checkin: {
    count: card.today - card.missedCheckin.length,
    isMissed: card.missedCheckin.length > 0,
  },
  task: {
    count: card.today - 1 - card.missedTask.length + (card.isTaskDone ? 1 : 0),
    isMissed: card.missedTask.length > 0,
  },
})

/** 持卡頁一份獎勵右邊顯示什麼：過去看有沒有錯過，今天看完成了沒，還沒到的不顯示 */
const getResult = (
  card: WeeklyPassCard,
  missed: number[],
  isDoneToday: boolean,
): WeeklyPassResult => {
  if (card.view < card.today)
    return missed.includes(card.view) ? "missed" : "credited"
  if (card.view > card.today) return "none"
  return isDoneToday ? "credited" : "action"
}

/** 任務進度條走到多少：今天還沒完成是一半，還沒到的天數是 0，其餘不顯示 */
const getProgress = (result: WeeklyPassResult, goal: number) => {
  if (result === "action") return goal / 2
  if (result === "none") return 0
  return null
}

/**
 * 持卡頁整頁要顯示什麼：正在看的那一天的兩份獎勵、各自的結果、任務進度與 Day 7 大獎兩格。
 * 用在持卡頁（PassPage）
 */
export const getWeeklyPassCardView = (card: WeeklyPassCard) => {
  const day = WEEKLY_PASS_REWARDS[card.view - 1]
  const taskResult = getResult(card, card.missedTask, card.isTaskDone)

  return {
    checkin: card.isLongName ? WEEKLY_PASS_LONG.checkin : day.checkin,
    task: card.isLongName ? WEEKLY_PASS_LONG.task : day.task,
    goal: day.goal,
    checkinResult: getResult(card, card.missedCheckin, true),
    taskResult,
    taskKind: card.view === card.today ? card.taskKind : "deposit",
    progress: getProgress(taskResult, day.goal),
    missed: [...card.missedCheckin, ...card.missedTask],
    grand: getWeeklyPassGrand(card),
    grandCheckin: card.isLongName
      ? WEEKLY_PASS_LONG.grandCheckin
      : WEEKLY_PASS_GRAND.checkin,
    grandTask: card.isLongName
      ? WEEKLY_PASS_LONG.grandTask
      : WEEKLY_PASS_GRAND.task,
  }
}

/**
 * 每日獎勵彈窗要顯示的四份獎勵。
 * 用在每日獎勵彈窗（Dialogs）
 */
export const getWeeklyPassDailyView = (daily: WeeklyPassDaily) => {
  const day = WEEKLY_PASS_REWARDS[daily.day - 1]

  return {
    checkin: daily.isLongName ? WEEKLY_PASS_LONG.checkin : day.checkin,
    task: daily.isLongName ? WEEKLY_PASS_LONG.task : day.task,
    goal: day.goal,
    grandCheckin: daily.isLongName
      ? WEEKLY_PASS_LONG.grandCheckin
      : WEEKLY_PASS_GRAND.checkin,
    grandTask: daily.isLongName
      ? WEEKLY_PASS_LONG.grandTask
      : WEEKLY_PASS_GRAND.task,
  }
}

/** 首頁示意的遊戲格 */
export const WEEKLY_PASS_HOME_TILES = ["1", "2", "3", "4", "5", "6", "7", "8"]

/** 捲進畫面後，上下各留多少 */
const WEEKLY_PASS_REVEAL_MARGIN = 20

/**
 * 把幾塊元素一起捲進畫面，已經整個看得到就不動。
 * 用在後台示意標出正在講的那一塊（Admin）
 * - 從最裡面能捲的容器開始捲，只捲剛好夠的距離
 * - 這一層捲到底還不夠 → 剩下的交給外面一層
 */
export const revealWeeklyPassParts = (parts: Element[]) => {
  const rects = parts.map((part) => part.getBoundingClientRect())
  if (!rects.length) return
  const ownTop = Math.min(...rects.map((rect) => rect.top))
  const ownBottom = Math.max(...rects.map((rect) => rect.bottom))

  /** 還要往下捲多少，負的是往上 */
  let rest: number | null = null
  let node = parts[0].parentElement
  while (node) {
    const { overflowY } = getComputedStyle(node)
    const room = node.scrollHeight - node.clientHeight
    if ((overflowY === "auto" || overflowY === "scroll") && room > 0) {
      if (rest === null) {
        // 容器自己可能有一截在視窗外，只算看得到的那一段
        const box = node.getBoundingClientRect()
        const top = Math.max(box.top, 0) + WEEKLY_PASS_REVEAL_MARGIN
        const bottom =
          Math.min(box.bottom, window.innerHeight) - WEEKLY_PASS_REVEAL_MARGIN
        rest = 0
        if (ownBottom > bottom) rest = ownBottom - bottom
        if (ownTop < top || ownBottom - ownTop > bottom - top)
          rest = ownTop - top
      }
      const move = Math.min(
        Math.max(rest, -node.scrollTop),
        room - node.scrollTop,
      )
      if (Math.abs(move) > 1) node.scrollBy({ top: move, behavior: "smooth" })
      rest -= move
      if (Math.abs(rest) <= 1) return
    }
    node = node.parentElement
  }
}

/**
 * 任務獎勵頂部彈窗的圖示與說明：Day 7 連同任務大獎時多一句。
 * 用在首頁最上方的頂部彈窗（Screen）
 */
export const getWeeklyPassToast = (state: WeeklyPassState) => {
  const prize =
    WEEKLY_PASS_REWARDS[
      state.toast === "grand" ? 6 : (state.daily?.day ?? 4) - 1
    ].task

  return {
    prize,
    text:
      state.toast === "grand"
        ? `Today's task is complete! ${prize.text} plus the Task Grand Prize of ${WEEKLY_PASS_GRAND.task.text} have been credited to your account.`
        : `Today's task is complete! ${prize.text} have been credited to your account.`,
  }
}

/** 各頁頂欄的標題 */
export const WEEKLY_PASS_BAR_TITLE = {
  buy: "Reward details",
  pass: "Reward details",
  pay: "Deposit",
  home: "Home",
  msg: "Messages",
  admin: "",
}

/** 後台活動配置的六個步驟 */
// prettier-ignore
export const WEEKLY_PASS_ADMIN_STEPS = ["1 活動模板設置", "2 活動圖片", "3 參與對象與名單", "4 活動條件", "5 風控條件", "6 提交預覽"]

/** 後台每一張畫面停在第幾步，消息推送不在步驟裡 */
export const WEEKLY_PASS_ADMIN_STEP: Record<WeeklyPassAdmin, number> = {
  step3: 2,
  step4: 3,
  step4Apply: 3,
  step4Error: 3,
  step6: 5,
  message: -1,
}

/** 後台示意的 7 天獎勵配置 */
// prettier-ignore
export const WEEKLY_PASS_ADMIN_ROWS = [
  { day: "第1天", checkin: "彩金", checkinAmount: "50", task: "免費旋轉", taskAmount: "Lucky Spins", kind: "充值", goal: "100" },
  { day: "第2天", checkin: "彩金", checkinAmount: "50", task: "免費旋轉", taskAmount: "Lucky Spins", kind: "充值", goal: "100" },
  { day: "第3天", checkin: "彩金", checkinAmount: "80", task: "免費旋轉", taskAmount: "Star Spins", kind: "投注", goal: "200" },
  { day: "第4天", checkin: "彩金", checkinAmount: "100", task: "免費旋轉", taskAmount: "Star Spins", kind: "充值", goal: "200" },
  { day: "第5天", checkin: "彩金", checkinAmount: "120", task: "積分", taskAmount: "300", kind: "投注", goal: "300" },
  { day: "第6天", checkin: "彩金", checkinAmount: "150", task: "積分", taskAmount: "300", kind: "充值", goal: "300" },
  { day: "第7天", checkin: "彩金", checkinAmount: "200", task: "免費旋轉", taskAmount: "Golden Spins", kind: "充值", goal: "500" },
]

/** 後台提交預覽的卡型獎勵摘要，一個參加的等級一段 */
// prettier-ignore
export const WEEKLY_PASS_ADMIN_SUMMARY = [
  "VIP0 Pass · 充值 300 PHP · 扣除 300 PHP · 7 天有額外獎勵 · 簽到大獎 彩金 300 · 任務大獎 積分 3000",
  "VIP1 Pass · 充值 300 PHP · 扣除 300 PHP · 7 天有額外獎勵 · 簽到大獎 彩金 300 · 任務大獎 積分 3000",
  "VIP2 Pass · 充值 500 PHP · 扣除 400 PHP · 7 天有額外獎勵 · 簽到大獎 彩金 500 · 任務大獎 免費旋轉 Star Free Spins",
  "VIP3 Pass · 充值 800 PHP · 扣除 600 PHP · 7 天有額外獎勵 · 簽到大獎 彩金 800 · 任務大獎 積分 8000",
  "VIP4 Pass · 充值 1000 PHP · 扣除 800 PHP · 7 天有額外獎勵 · 簽到大獎 彩金 1000 · 任務大獎 積分 10000",
]

/** 金額寫法：₱ 加千分位 */
export const formatWeeklyPassPeso = (amount: number) =>
  `₱${amount.toLocaleString("en-US")}`
