import { createTrackPlayer, formatTrack } from "../../../tracks"
import type {
  CompareBuildContext,
  CompareConfig,
  CompareMark,
  CompareTiming,
} from "../../ComparePage/types"
import { buildGameScene, GAME_TAB_RULE } from "../animations"
import { GAME_CELL_COUNT, GAME_LISTS, type GameAsk } from "../constants"
import { GAME_PANEL_SEEN_MS } from "../plans/common"
import type { GameMotion } from "../plans/types"
import { readGameClear } from "./clear"
import {
  GAME_CONDITIONS,
  GAME_COVER_LAGS,
  GAME_DEV_PARTS,
  GAME_DEV_TRACKS,
  GAME_PLAIN_SHIFT,
  GAME_WAY_OPTIONS,
  getGameSceneTabs,
} from "./constants"
import { GAME_WAY_PLANS } from "./plans"
import { GAME_PLATE } from "./plans/shared"
import { map, sortBy } from "lodash"

/** 第幾毫秒發生什麼事 */
type GameMoment = [ms: number, label: string]

/** 換上之後多久，最看得出每一種的差別（ms） */
const POSE_LAG = { enter: 360, switch: 130, empty: 300 }

/** 對照頁選的做法與條件 → 哪一種做法 & 這一次的情況 & 完整時間表 */
const readPlan = (config: CompareConfig) => {
  const { value: way } =
    GAME_WAY_OPTIONS.find((item) => item.value === config.way) ??
    GAME_WAY_OPTIONS[0]
  const { when, reply, result } = config.ask
  const isSwitch = when === "switch"
  const [first, second] = getGameSceneTabs(config.ask)
  const games = GAME_LISTS[isSwitch ? second : first]
  const before = isSwitch ? GAME_LISTS[first] : []
  /** 原本畫面上就有的圖，不會晚到 */
  const seen = new Set(map(before.slice(0, GAME_CELL_COUNT), "cover"))
  const ask: GameAsk = {
    moment: isSwitch ? "switch" : "enter",
    replyMs: Number(reply),
    games: result === "none" ? [] : games,
    before,
    lags:
      result === "late"
        ? games
            .slice(0, GAME_CELL_COUNT)
            .map(({ cover }, index) =>
              seen.has(cover) ? 0 : GAME_COVER_LAGS[index],
            )
        : [],
  }
  return { way, ask, plan: GAME_WAY_PLANS[way].build(ask) }
}

/** 哪一種做法 & 這一次的情況 & 完整時間表 */
type GameRead = ReturnType<typeof readPlan>

/** 拿到之後哪幾刻看得清楚：圖比較晚到就分成比例與圖兩個 */
const readClears = ({ ask, plan }: GameRead): GameMoment[] => {
  const { games, lags } = ask
  const { rateAt, clearAt } = readGameClear(plan, games.length)
  if (!games.length) return [[clearAt, "看得到圖"]]
  if (!lags.some(Boolean)) return [[clearAt, "看得清楚"]]
  return [
    [rateAt, "看清比例"],
    [clearAt, "圖到齊"],
  ]
}

/** 比較不重要的時刻：開始之前先發生的事、這一種最關鍵的那一刻、全部停下 */
const readMinors = ({ way, ask, plan }: GameRead): GameMoment[] => {
  const { moment, replyMs } = ask
  const { beat, doneAt } = plan
  const minors: GameMoment[] = [
    [beat.ms, beat.label],
    [doneAt, "全部停下"],
  ]
  if (moment === "enter" && replyMs < GAME_PANEL_SEEN_MS)
    minors.push([GAME_PANEL_SEEN_MS, "面板站好"])
  if (way !== "now" && replyMs > GAME_PLATE.at)
    minors.push([GAME_PLATE.at, "出現底板"])
  return minors
}

/** 時間列上的時刻，照先後排 */
const readMarks = (read: GameRead): CompareMark[] => {
  const { replyMs, games } = read.ask
  const reply = games.length ? "拿到遊戲" : "拿到結果"
  return sortBy(
    [
      { ms: replyMs, label: reply, side: "left" },
      ...readClears(read).map(([ms, label]): CompareMark => ({
        ms,
        label,
        side: "right",
      })),
      ...readMinors(read).map(([ms, label]): CompareMark => ({
        ms: Math.round(ms),
        label,
        side: "right",
        isMinor: true,
      })),
    ],
    "ms",
  )
}

/** 某一種做法在目前條件下的時間：小格的一行字、重要的時刻、多久播完、哪一刻最看得出差別 */
export const getGameTiming = (config: CompareConfig): CompareTiming => {
  const read = readPlan(config)
  const { plan, ask } = read
  const [clear, cover] = readClears(read).map(
    ([ms]) => `${ms - ask.replyMs} ms`,
  )
  return {
    endMs: plan.endAt,
    poseMs: plan.startAt + POSE_LAG[ask.games.length ? ask.moment : "empty"],
    summary: cover
      ? `拿到後比例 ${clear}、圖 ${cover} 到齊`
      : `拿到後 ${clear} ${ask.games.length ? "看清楚" : "看到圖"}`,
    marks: readMarks(read),
  }
}

/** 一款遊戲的時間表寫成文字 */
const formatGame = (title: string, motion: GameMotion) => [
  ...GAME_DEV_PARTS.flatMap((part) =>
    GAME_DEV_TRACKS.flatMap(({ key, label }) =>
      formatTrack(
        `${title}，${part.label}：${label}`,
        motion[part.key]?.[key] ?? [],
      ),
    ),
  ),
  ...formatTrack(
    `${title}，比例停在哪一列（0 自己的，1 上一款的）`,
    motion.rate ?? [],
  ),
  ...formatTrack(
    `${title}，金額停在哪一列（0 自己的，1 空的，2 上一款的，-1 捲走之後的空白）`,
    motion.amount ?? [],
  ),
]

/** 某一種做法的完整時間表 */
export const getGameDevText = (config: CompareConfig) => {
  const read = readPlan(config)
  const { way, plan, ask } = read
  const { rule, wait } = GAME_WAY_PLANS[way]
  const conditions = GAME_CONDITIONS.map(({ key, label, options }) => {
    const option = options.find((item) => item.value === config.ask[key])
    return `- ${label}：${option?.label}`
  })
  /** 第一格是前三名，第四格是一般的 */
  const [first, , , fourth] = plan.cells
  const start = ask.moment === "switch" ? "點下分類" : "進頁面"
  return [
    [
      "條件",
      ...conditions,
      `- 時刻都從${start}算起，沒寫單位的數字都是毫秒`,
      "- 最後「每一段的時間」只對這組條件；別的情況照中間幾段的規則排，或換條件再複製一次",
    ].join("\n"),
    [
      "重要的時刻",
      ...readMarks(read).map(({ ms, label }) => `- ${ms}：${label}`),
      "- 看得清楚＝露出來的每一格都到位的那一刻，之後的強調不算",
    ].join("\n"),
    `怎麼排\n${rule}`,
    `還沒拿到、圖晚到、沒有遊戲${way === "now" ? "" : "（每一種新做法都一樣）"}\n${wait}`,
    `頁籤（每一種做法都一樣）\n${GAME_TAB_RULE}`,
    "每一段的時間",
    ...(ask.before.length ? formatGame("上一類的第一格", first.old) : []),
    ...GAME_DEV_TRACKS.flatMap(({ key, label }) =>
      formatTrack(`第一格的底板，整格：${label}`, first.bone?.card[key] ?? []),
    ),
    ...formatTrack(
      `第一格的底板，${GAME_DEV_TRACKS[4].label}`,
      first.bone?.plate?.turn ?? [],
    ),
    ...formatTrack("第一格的底板，圖示的透明度", first.bone?.icon ?? []),
    ...formatTrack("第一格的底板，空膠囊的透明度", first.bone?.pill ?? []),
    ...(ask.games.length
      ? [
          ...formatGame("這一類的第一格（前三名）", first.next),
          ...formatGame("這一類的第四格（一般的）", fourth.next),
        ]
      : [
          ...formatTrack("沒有遊戲的圖：透明度", plan.empty?.opacity ?? []),
          ...formatTrack(
            "沒有遊戲的圖：上下位移（px，寬 390 時）",
            plan.empty?.y ?? [],
          ),
          ...formatTrack("沒有遊戲的圖：大小", plan.empty?.scale ?? []),
          ...formatTrack(
            "沒有遊戲的圖：落地壓扁（上下）",
            plan.empty?.squash ?? [],
          ),
        ]),
  ].join("\n\n")
}

/** 在一個畫面上建立某一種做法的所有動畫 */
export const buildGameCompare = ({
  stage,
  track,
  ...config
}: CompareBuildContext) => {
  const { plan, ask } = readPlan(config)
  const [first, second] = getGameSceneTabs(config.ask)
  buildGameScene({
    stage,
    track,
    plan,
    isPanelStill: true,
    ...(ask.moment === "switch" ? { from: first, to: second } : { to: first }),
  })
  if (config.ask.when !== "plain") return
  // 沒有頁籤：頁籤藏起來，下面整塊往上移
  const play = createTrackPlayer({ stage, endAt: plan.endAt, track })
  play(".gamePhone-tabs", { opacity: [[0, 0]] }, (value) => value)
  play(
    ".gamePhone-tabs ~ .gamePhone-tip, .gamePhone-tabs ~ .gamePhone-list",
    { y: [[0, -GAME_PLAIN_SHIFT]] },
    ({ y }) => ({ transform: `translateY(${y}px)` }),
  )
}
