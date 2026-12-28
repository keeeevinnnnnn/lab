import type {
  CompareAsk,
  CompareCondition,
  CompareConfig,
  CompareNote,
  CompareWay,
} from "../../ComparePage/types"
import type { GameTab } from "../constants"
import type { GameItemMotion, GameMotion } from "../plans/types"
import type { GameWay } from "./plans"

/** 五種做法，順序即編號 */
export const GAME_WAY_OPTIONS: (CompareWay & { value: GameWay })[] = [
  {
    value: "film",
    label: "捲動換片",
    desc: "格子固定，封面在自己的框裡往上捲進來。",
    points: [
      {
        label: "換分類時",
        text: "舊的捲走，新的接上；超過 0.3 秒先捲成空底板。",
      },
      { label: "好在", text: "格子留在原位，眼睛不用重新找位置。" },
      { label: "代價", text: "第一次進來比較平，沒有很大的驚喜。" },
    ],
  },
  {
    value: "land",
    label: "疊上蓋章",
    desc: "一張張落在桌上，前三名的比例再用蓋的。",
    points: [
      {
        label: "換分類時",
        text: "新的直接蓋在舊的上面；超過 0.3 秒先蓋上空底板。",
      },
      { label: "好在", text: "只有前三名的比例用蓋的，一眼就看到。" },
      { label: "代價", text: "每一張都有落下的動作，進頁面時比較熱鬧。" },
    ],
    isSuggested: true,
  },
  {
    value: "flip",
    label: "翻牌揭曉",
    desc: "一張張翻過來，翻開才知道是哪一款。",
    points: [
      {
        label: "換分類時",
        text: "整張翻成新的；超過 0.3 秒先翻到牌背等。",
      },
      {
        label: "好在",
        text: "進頁面和等得久時，先看到比例再看到遊戲，最像揭曉。",
      },
      {
        label: "代價",
        text: "進頁面和等過之後，要多等它翻開；別的地方也翻就會撞款。",
      },
    ],
  },
  {
    value: "unfold",
    label: "徽章展開",
    desc: "比例先到，封面再從徽章那個角展開。",
    points: [
      {
        label: "換分類時",
        text: "比例先換，新封面再蓋上舊的；超過 0.3 秒先收成空底板。",
      },
      { label: "好在", text: "不管快慢，都是先看到比例、再看到遊戲。" },
      {
        label: "代價",
        text: "封面是一點點露出來的，展開完才看得出是哪一款。",
      },
    ],
  },
  {
    value: "now",
    label: "現在這版",
    desc: "對角一張張浮上來，每張落定後都蓋一次徽章。",
    points: [
      { label: "換分類時", text: "舊的留著不動，拿到後整批消失再重來。" },
      { label: "好在", text: "正式專案已經是這樣，不用改。" },
      {
        label: "代價",
        text: "等的時候沒有提示；圖晚到時，比例先懸在空白上。",
      },
    ],
  },
]

/** 可以換的條件：什麼情況、多久拿到（ms）、拿到什麼 */
export const GAME_CONDITIONS: CompareCondition[] = [
  {
    key: "when",
    label: "情況",
    options: [
      { value: "switch", label: "換分類" },
      { value: "enter", label: "進頁面" },
      { value: "plain", label: "沒頁籤" },
    ],
  },
  {
    key: "reply",
    label: "多久拿到",
    options: [
      { value: "200", label: "0.2 秒" },
      { value: "600", label: "0.6 秒" },
      { value: "1500", label: "1.5 秒" },
      { value: "4000", label: "4 秒" },
    ],
  },
  {
    key: "result",
    label: "拿到",
    options: [
      { value: "some", label: "有遊戲" },
      { value: "late", label: "圖晚到" },
      { value: "none", label: "沒遊戲" },
    ],
  },
]

/** 圖晚到：每一格的封面比遊戲晚多久（ms） */
export const GAME_COVER_LAGS = [
  260, 700, 180, 480, 1050, 360, 620, 900, 420, 780, 560, 1200,
]

/** 換分類：從第一類換到第二類，兩類的遊戲大多不一樣 */
const SWITCH_TABS: GameTab[] = ["slots", "arcade"]
/** 第一次進頁面：只有這一類 */
const ENTER_TABS: GameTab[] = ["all"]

/** 這組條件的畫面上放哪幾類 */
export const getGameSceneTabs = ({ when }: CompareAsk) =>
  when === "switch" ? SWITCH_TABS : ENTER_TABS

/** 進頁面時每一種怎麼動，有沒有頁籤都一樣 */
const GAME_ENTER_TEXTS: Record<GameWay, string> = {
  film: "先浮上空底板，封面再從下面捲進來。",
  land: "拿到就一張張落下；超過 0.3 秒先浮上空底板。",
  flip: "先在牌背亮出比例，再一張張翻開。",
  unfold: "比例先釘上去，封面再從左上角展開。",
  now: "拿到之前一片空白，拿到後對角一張張浮上來。",
}

/** 沒有遊戲時怎麼動：四種新做法、現在這版 */
const GAME_NONE_NOTES: Record<"next" | "now", CompareNote> = {
  next: {
    desc: "沒有遊戲時，四種新做法都一樣：格子收掉，圖冒出來。",
    points: [
      { label: "等的時候", text: "超過 0.3 秒，先換成空底板。" },
      { label: "沒有遊戲時", text: "有格子就先縮小淡掉，圖再從下面冒出來。" },
    ],
  },
  now: {
    desc: "沒有遊戲時，列表直接不見，空一拍圖才落下來。",
    points: [
      { label: "等的時候", text: "換分類時舊的留著；進頁面時一片空白。" },
      { label: "沒有遊戲時", text: "先空 0.45 秒，圖再從上面落下來。" },
    ],
  },
}

/** 說明跟著條件換：沒有遊戲時整份換掉；進頁面時，第一欄從「換分類時」換成「進頁面時」 */
export const getGameNote = ({
  way,
  ask,
}: CompareConfig): CompareNote | undefined => {
  if (ask.result === "none")
    return GAME_NONE_NOTES[way === "now" ? "now" : "next"]
  const option = GAME_WAY_OPTIONS.find((item) => item.value === way)
  if (!option || ask.when === "switch") return undefined
  return {
    points: [
      { label: "進頁面時", text: GAME_ENTER_TEXTS[option.value] },
      ...option.points.slice(1),
    ],
  }
}

/** 沒有頁籤時，下面整塊往上移多少（px） */
export const GAME_PLAIN_SHIFT = 32

/** 給開發的時間表：一款遊戲分成哪幾塊 */
export const GAME_DEV_PARTS = [
  { key: "card", label: "整張" },
  { key: "side", label: "封面和徽章" },
  { key: "window", label: "封面框" },
  { key: "plate", label: "框裡的底板" },
  { key: "cover", label: "封面" },
  { key: "badge", label: "徽章" },
  { key: "pill", label: "金額膠囊" },
] as const satisfies { key: keyof GameMotion; label: string }[]

/** 給開發的時間表：每一塊有哪幾條軌道 */
export const GAME_DEV_TRACKS = [
  { key: "opacity", label: "透明度" },
  { key: "x", label: "左右位移（px，寬 390 時）" },
  { key: "y", label: "上下位移（px，寬 390 時）" },
  { key: "scale", label: "大小" },
  { key: "turn", label: "左右翻面（度，超過 90 看不到）" },
] as const satisfies { key: keyof GameItemMotion; label: string }[]
