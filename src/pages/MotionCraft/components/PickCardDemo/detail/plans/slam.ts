import { moveTrack, TRACK_EASE, type TrackKey } from "../../../../tracks"
import { SUM_AMOUNTS } from "../../../PickSumDemo/constants"
import {
  buildCalmSumPlan,
  buildSumPlan,
  SUM_LOSE_RULE,
  SUM_WAYS,
} from "../../../PickSumDemo/plans"
import {
  PICK_SUM_DEFAULT,
  type PickAsk,
  type PickSumWay,
} from "../../constants"
import { createOtherPick, PICK_OTHER_SHADE } from "../../plans/common"
import type { PickCardMotion, PickPlan } from "../../plans/types"
import { getPickShakeKeys, WEIGH_RULE, weighPick } from "./raise"
import { finishPickPlan, getPickGoAt, PICK_EASE, returnPick } from "./shared"

const { out, inOut } = TRACK_EASE

/** 最早什麼時候翻（ms） */
const TURN_AT = 430
/** 翻一張要多久、自己那張晚多久（ms） */
const TURN = { ms: 340, lag: 170 }
/** 升到空中：自己那張、對手那張各多高、多久到（ms） */
const RISE = { mine: { lift: 1.6, ms: 480 }, other: { lift: 1.25, ms: 420 } }
/** 從開始翻到往下拍、到拍在桌上（ms） */
const FALL_MS = 560
const HIT_MS = 680
/** 對手那張等著的時候：縮到多小、暗多少、多久（ms） */
const REST = { scale: 0.94, shade: 0.35, ms: 230 }
/** 等的時候旁邊壓多暗、多久（ms），拍下後多久亮回來（ms） */
const DARK = { value: 0.5, ms: 340, backMs: 200 }
/** 燈暗相撞：旁邊的暗交給整個窗的暗接手，結果出現後多久開始、多久（ms） */
const SUM_DARK = { at: 170, ms: 210 }
/** 兩張牌一起推近：等的時候多大、多久到（ms）、翻的時候再到多大、拍下後多久退回原本大小（ms） */
const PUSH = { zoom: 1.06, ms: 430, more: 1.08, backMs: 140 }
/** 沒領到：放回桌上要多久（ms） */
const BACK_MS = 220
/** 贏的那張站到前面：多大、往上多少（px） */
const WINNER = { scale: 1.07, y: -5 }
/** 對手輸了退後：縮到多小、往下多少（px）、暗多少 */
const RIVAL_LOST = { scale: 0.92, y: 3, shade: 0.65 }
/** 自己輸了被震歪：往外、往下各多少（px）、停在幾度、縮到多小、暗多少 */
const MINE_LOST = { x: -5, y: 6, tilt: -3, scale: 0.95, shade: 0.45 }
/** 拍下之後，隔多久出現結果（ms）；輸了多留一點時間比大小 */
const RESULT_LAG_MS = { win: 60, lose: 120 }

/** 結果還沒回來時怎麼做，給開發看的規則 */
export const SLAM_WAIT = `${WEIGH_RULE}
- 等的時候旁邊用 ${DARK.ms} 壓暗到 ${DARK.value}，兩張牌一起放大到 ${PUSH.zoom} 倍，中心在這一組往下九成的地方；對手那張縮到 ${REST.scale}、蓋 ${REST.shade} 的黑
- 贏或輸：最早 ${TURN_AT} 開始翻。對手那張離桌 ${RISE.other.lift} 先翻，自己那張再舉到 ${RISE.mine.lift}、晚 ${TURN.lag} 才翻，各翻 ${TURN.ms}
- 兩張都在空中翻完，${FALL_MS} 時一起往下拍，${HIT_MS} 時同時落在桌上；中間不落地、不分兩次落定
- 沒領到：不翻，用 ${BACK_MS} 放回桌上，燈亮回來
- 連著領好幾張時，只有第一張讓窗震`

/** 輸贏與金額怎麼做，給開發看的規則 */
export const SLAM_RESULT_RULE = `- 對手那張不管輸贏，翻開都是亮的，往下拍時才分出亮暗。不能一翻開就是灰的，不然還沒看到自己的牌就知道贏了
- 對手的點數只抽中間的 6～10：它先翻開，太小讓人覺得穩贏，輸了像被坑
- 贏了：自己那張放大到 ${WINNER.scale}、往上 ${-WINNER.y}px；對手那張縮到 ${RIVAL_LOST.scale}、往下 ${RIVAL_LOST.y}px、蓋 ${RIVAL_LOST.shade} 的黑
- 輸了：對手那張落下就停在原本的大小，不再放大；自己那張往外 ${-MINE_LOST.x}px、往下 ${MINE_LOST.y}px，歪過頭一點再停在 ${MINE_LOST.tilt} 度，縮到 ${MINE_LOST.scale}、蓋 ${MINE_LOST.shade} 的黑
- 拍下的同時退回原本大小；贏了隔 ${RESULT_LAG_MS.win}、輸了隔 ${RESULT_LAG_MS.lose} 出現結果的字
- 不管輸贏，拍下的同時燈亮回來，用 ${DARK.backMs}
- 贏了才有運鏡，輸了整個窗不動
${SUM_WAYS[PICK_SUM_DEFAULT].rule}
${SUM_LOSE_RULE}`

/** 往下拍的時候才走到最後的樣子，在那之前停在空中的值 */
const land = (
  { fallAt, hitAt }: { fallAt: number; hitAt: number },
  value: number,
): TrackKey[] => [
  [fallAt, 0],
  [hitAt, value, PICK_EASE.fall],
]

/**
 * 拿起拍下：整張拿起來等 → 結果回來兩張在空中翻面 → 一起拍回桌上，落下就分出輸贏 → 結算金額。
 * sumWay → 贏了之後結算金額怎麼出場
 * isCalm → 系統設定減少動態
 */
export const buildSlam = (
  ask: PickAsk,
  {
    sumWay = PICK_SUM_DEFAULT,
    isCalm = false,
  }: { sumWay?: PickSumWay; isCalm?: boolean } = {},
): PickPlan => {
  const { result } = ask
  const goAt = getPickGoAt(ask, TURN_AT)
  const raised = weighPick(goAt)
  const rest = createOtherPick({
    scale: [
      [30, 1],
      [30 + REST.ms, REST.scale, out],
    ],
    shade: [
      [30, PICK_OTHER_SHADE],
      [30 + REST.ms, REST.shade, out],
    ],
  })
  const zoom: TrackKey[] = [
    [30, 1],
    [30 + PUSH.ms, PUSH.zoom, PICK_EASE.rise],
  ]
  const dark: TrackKey[] = [
    [30, 0],
    [30 + DARK.ms, DARK.value, out],
  ]

  if (result === "failed")
    return finishPickPlan(ask, {
      mine: returnPick(raised, goAt, BACK_MS),
      other: returnPick(rest, goAt, BACK_MS),
      zoom: moveTrack(zoom, goAt, BACK_MS, 1, inOut),
      dark: moveTrack(dark, goAt, BACK_MS, 0, inOut),
      openAt: goAt,
    })

  const isWin = result === "win"
  const fallAt = goAt + FALL_MS
  const hitAt = goAt + HIT_MS
  const resultAt = hitAt + RESULT_LAG_MS[result]
  /** 燈暗相撞接著要壓得更暗，中間不亮回來 */
  const isSumDark = isWin && !isCalm && sumWay === "clash"
  const time = { fallAt, hitAt }
  const mineAt = goAt + TURN.lag
  const mine: PickCardMotion = {
    x: [
      ...moveTrack(raised.x, goAt, 300, 0, inOut),
      ...land(time, isWin ? 0 : MINE_LOST.x),
    ],
    y: land(time, isWin ? WINNER.y : MINE_LOST.y),
    lift: [
      ...moveTrack(
        raised.lift,
        goAt,
        RISE.mine.ms,
        RISE.mine.lift,
        PICK_EASE.rise,
      ),
      [fallAt, RISE.mine.lift],
      [hitAt, 0, PICK_EASE.fall],
    ],
    tilt: [
      ...moveTrack(raised.tilt, goAt, RISE.mine.ms, 0, inOut),
      ...land(time, isWin ? 0 : MINE_LOST.tilt * 1.5),
      [hitAt + 130, isWin ? 0 : MINE_LOST.tilt, out],
    ],
    angle: moveTrack(raised.angle, mineAt, TURN.ms, 180, PICK_EASE.flip),
    scale: isWin
      ? [
          [goAt, 1],
          [fallAt, 1.04, inOut],
          [hitAt, 1.01, PICK_EASE.fall],
          [hitAt + 90, WINNER.scale + 0.03, out],
          [hitAt + 230, WINNER.scale, inOut],
        ]
      : [
          [goAt, 1],
          [fallAt, 1.02, inOut],
          [hitAt, MINE_LOST.scale - 0.03, PICK_EASE.fall],
          [hitAt + 160, MINE_LOST.scale, out],
        ],
    shade: [
      [fallAt, 0],
      [hitAt + 60, isWin ? 0 : MINE_LOST.shade, out],
    ],
  }
  const other: PickCardMotion = {
    ...rest,
    y: land(time, isWin ? RIVAL_LOST.y : 0),
    lift: [
      [goAt, 0],
      [goAt + RISE.other.ms, RISE.other.lift, PICK_EASE.rise],
      [fallAt, RISE.other.lift],
      [hitAt, 0, PICK_EASE.fall],
    ],
    tilt: [
      [goAt, 0],
      [goAt + 230, 3, out],
      [fallAt - 60, 0, inOut],
    ],
    angle: [
      [goAt, 0],
      [goAt + TURN.ms, 180, PICK_EASE.flip],
    ],
    scale: [
      ...moveTrack(rest.scale, goAt, 300, 1),
      [fallAt, 1],
      [hitAt, isWin ? RIVAL_LOST.scale - 0.02 : 0.96, PICK_EASE.fall],
      [hitAt + 150, isWin ? RIVAL_LOST.scale : 1, out],
    ],
    shade: [
      ...moveTrack(rest.shade, goAt, 200, 0),
      [fallAt, 0],
      [hitAt + 60, isWin ? RIVAL_LOST.shade : 0, out],
    ],
  }
  return finishPickPlan(ask, {
    mine,
    other,
    zoom: [
      ...moveTrack(zoom, goAt, FALL_MS, PUSH.more, inOut),
      [hitAt + PUSH.backMs, 1, out],
    ],
    dark: isSumDark
      ? [
          ...dark,
          [resultAt + SUM_DARK.at, DARK.value],
          [resultAt + SUM_DARK.at + SUM_DARK.ms, 0],
        ]
      : [...dark, [fallAt, DARK.value], [hitAt + DARK.backMs, 0, out]],
    shake: getPickShakeKeys(hitAt),
    openAt: hitAt,
    resultLag: RESULT_LAG_MS[result],
    finish: "text",
    sum: isCalm
      ? buildCalmSumPlan(resultAt, result)
      : buildSumPlan({
          way: sumWay,
          outcome: result,
          amount: SUM_AMOUNTS.normal,
          at: resultAt,
        }),
    isOtherBright: true,
  })
}
