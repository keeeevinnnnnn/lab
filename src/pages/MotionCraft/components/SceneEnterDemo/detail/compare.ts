import type {
  CompareBuildContext,
  CompareConfig,
  CompareMark,
  CompareTiming,
} from "../../ComparePage/types"
import { buildSceneEnter, getSceneTimes } from "../enter"
import { SCENE_BAR_RULE } from "../enter/bars"
import {
  getFoldBeat,
  getRiseBeat,
  HERO_ZOOM,
  RISE,
  SETTLE_BACK_CURVE,
  type SceneWay,
} from "../enter/ways"
import { SCENE_WAY_OPTIONS } from "./constants"
import { range, sortBy } from "lodash"

/** 最看得出差別的那一刻（ms） */
const POSE_MS = 440

/** 離待領看板幾面 → 是哪幾條 */
const FACE_NAMES = [
  "待領看板",
  "公告、任務卡 1",
  "今日看板、任務卡 2",
  "主視覺、再下面的",
]

/** 目前看哪一種做法 */
const readWay = ({ way }: CompareConfig): SceneWay =>
  (SCENE_WAY_OPTIONS.find((item) => item.value === way) ?? SCENE_WAY_OPTIONS[0])
    .value

/** 某一種做法的時間：小格的一行字、重要的時刻、多久播完 */
export const getSceneTiming = (config: CompareConfig): CompareTiming => {
  const { openAt, mainAt, stillAt, claimAt, endAt } = getSceneTimes(
    readWay(config),
  )
  const marks: CompareMark[] = [
    { ms: openAt, label: "開始攤", side: "right" },
    { ms: Math.round(mainAt), label: "能領的錢停好", side: "left" },
    { ms: Math.round(stillAt), label: "整頁停好", side: "right" },
    { ms: claimAt, label: "領取鈕放大", side: "right", isMinor: true },
  ]
  return {
    endMs: endAt,
    poseMs: POSE_MS,
    summary: `${Math.round(stillAt)} ms 停好`,
    marks: sortBy(marks, "ms"),
  }
}

/** 某一種做法的完整時間表：重要的時刻 → 每一條怎麼攤 → 這一種才有的 → 四種都一樣的 */
export const getSceneDevText = (config: CompareConfig) => {
  const way = readWay(config)
  const { openAt, amount, amountCue, today } = getSceneTimes(way)
  const marks = getSceneTiming(config).marks.map(
    ({ ms, label }) => `- ${ms}：${label}`,
  )
  /** 幾面 → 一行一條的時間 */
  const formatBeats = (
    getBeat: (steps: number) => { at: number; lasts: number },
    getTail: (steps: number) => string,
  ) =>
    range(FACE_NAMES.length).map((steps) => {
      const { at, lasts } = getBeat(steps)
      const from = Math.round(openAt + at)
      const to = Math.round(openAt + at + lasts)
      return `- ${FACE_NAMES[steps]}：${from}～${to}${getTail(steps)}`
    })
  const folds = formatBeats(
    (steps) => getFoldBeat(way, steps),
    (steps) => {
      const { curve, over, back } = getFoldBeat(way, steps)
      const tail = over ? `，攤過頭 ${over} 度，最後 ${back} ms 回平` : ""
      return `，cubic-bezier(${curve.join(", ")})${tail}`
    },
  )
  const extras: Record<SceneWay, string[]> = {
    settle: [
      `回彈\n- 回平的曲線 cubic-bezier(${SETTLE_BACK_CURVE.join(", ")})\n- 離待領看板越遠攤過頭越多；待領看板不彈`,
    ],
    popup: [
      [
        "東西立起來（以自己的底邊為軸，透視距離 900）",
        ...formatBeats(getRiseBeat, () => ""),
        `- 往後躺 ${RISE.from} 度 → 走到 ${RISE.overAt * 100}% 時過頭 ${-RISE.over} 度（${RISE.easeUp}）→ 站正（${RISE.easeBack}）`,
      ].join("\n"),
    ],
    hero: [
      `主視覺的圖\n- ${openAt}～${openAt + HERO_ZOOM.lasts}：${HERO_ZOOM.from} → 1 倍（${HERO_ZOOM.ease}），超出原本範圍的裁掉`,
    ],
    now: [],
  }
  return [
    ["重要的時刻（ms，從進度條跑滿算起）", ...marks].join("\n"),
    ["每一條從 90 度攤到 0 度", ...folds].join("\n"),
    ...extras[way],
    [
      "能領的金額",
      amount
        ? `- ${amount.from}～${amount.to}：從 0 跑到能領的數，前面快後面慢`
        : "- 一直是同一個數",
      `- ${amountCue.from}～${amountCue.to}：放大到 1.25 倍再回來`,
    ].join("\n"),
    ...(today
      ? [
          `今日金額\n- ${today.from}～${today.to}：從 0 跑到今天領過的數，跑法一樣，不放大；是 0 就不跑`,
          `任務卡的進度條\n${SCENE_BAR_RULE}`,
        ]
      : []),
    "怎麼摺、載入畫面怎麼收，看卡片上的「給開發」",
  ].join("\n\n")
}

/** 在一個畫面上建立某一種做法的所有動畫，第 0 毫秒是進度條跑滿的那一刻 */
export const buildSceneCompare = ({
  stage,
  track,
  ...config
}: CompareBuildContext) => {
  const phone = stage.querySelector<HTMLElement>(".scenePhone-view")
  if (!phone) return
  buildSceneEnter({
    phone,
    way: readWay(config),
    fullAt: 0,
    play: (elements, frames, timing) =>
      elements.forEach((element) => track(element.animate(frames, timing))),
  })
}
