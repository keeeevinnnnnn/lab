import { TRACK_EASE } from "../../../tracks"
import {
  PICK_SUM_LAG_MS,
  PICK_SUM_RULE,
  PICK_SUM_SETTLE_MS,
} from "../../PickCardDemo/playSum"
import {
  SUM_TOTAL_SPOT,
  type SumAmount,
  type SumOutcome,
  type SumWay,
} from "../constants"
import { SUM_CAMERA } from "./camera"
import { SUM_CLASH } from "./clash"
import { SUM_FALL } from "./fall"
import { toSumMotion } from "./shared"
import { SUM_STARS } from "./stars"
import type { SumPlan, SumWayPlan } from "./types"

const { out, inOut } = TRACK_EASE

/** 輸了：獎金從多低浮上來（px）、多久後開始、多久（ms） */
const KEEP = { y: 10, lag: 120, ms: 180 }
/** 輸了：加碼那格暗到剩幾成 */
const BOOST_OFF = 0.35
/** 算式版的總額拍下來，多久後看得到（ms） */
const FORMULA_SEEN_LAG = 515

/** 每一種做法贏了之後怎麼排 */
export const SUM_WAYS: Record<SumWay, SumWayPlan> = {
  clash: SUM_CLASH,
  fall: SUM_FALL,
  stars: SUM_STARS,
  camera: SUM_CAMERA,
  now: {
    build: (at) => ({
      motions: {},
      bursts: [],
      shots: [],
      isFormula: true,
      seenAt: at + FORMULA_SEEN_LAG,
      confirmAt: at + PICK_SUM_LAG_MS.win,
      doneAt: at + PICK_SUM_LAG_MS.win + PICK_SUM_SETTLE_MS,
    }),
    rule: PICK_SUM_RULE,
  },
}

/** 輸了怎麼做，給開發看的規則 */
export const SUM_LOSE_RULE = `- 輸了不壓暗、不噴星星：結果出現 ${KEEP.lag} 後，獎金在總額的位置從下面 ${KEEP.y}px 浮上來，用 ${KEEP.ms}
- 上面加碼那格同時暗到剩 ${BOOST_OFF * 100}%，不然像是已經加上去了`

/** 輸了：獎金浮上來 & 加碼那格變暗 */
const buildLosePlan = (at: number, isFormula: boolean): SumPlan => {
  const showAt = at + KEEP.lag
  const confirmAt = at + PICK_SUM_LAG_MS.lose
  return {
    motions: isFormula
      ? {}
      : {
          keep: toSumMotion([
            [showAt, { opacity: 0, y: KEEP.y }],
            [showAt + KEEP.ms, { opacity: 1, y: 0 }, out],
          ]),
          bonus: toSumMotion([
            [showAt, { scale: 1 }],
            [showAt + 90, { scale: 1.12 }, out],
            [showAt + 300, { scale: 1 }, inOut],
          ]),
          boost: toSumMotion([
            [at + 60, { opacity: 1 }],
            [at + 260, { opacity: BOOST_OFF }, out],
          ]),
        },
    bursts: [],
    shots: [],
    isFormula,
    seenAt: showAt + KEEP.ms,
    confirmAt,
    doneAt: confirmAt + PICK_SUM_SETTLE_MS,
  }
}

/** 系統設定減少動態時：什麼都不飛，結果出現的同時原地淡入最後的樣子 */
export const buildCalmSumPlan = (at: number, outcome: SumOutcome): SumPlan => {
  const { motions, ...rest } = buildLosePlan(at, false)
  const { x, y } = SUM_TOTAL_SPOT
  const show = toSumMotion([
    [at, { opacity: 0 }],
    [at + 150, { opacity: 1 }],
  ])
  return outcome === "lose"
    ? { ...rest, motions: { keep: show, boost: motions.boost } }
    : {
        ...rest,
        motions: { total: { ...show, x: [[0, x]], y: [[0, y]] } },
        swap: { at, ms: 0 },
      }
}

type SumPlanOptions = {
  way: SumWay
  outcome: SumOutcome
  amount: SumAmount
  /** 結果的字出現的時刻（ms） */
  at: number
}

/** 某一種做法從結果的字出現到金額站穩的完整時間表 */
export const buildSumPlan = ({
  way,
  outcome,
  amount,
  at,
}: SumPlanOptions): SumPlan =>
  outcome === "lose"
    ? buildLosePlan(at, way === "now")
    : SUM_WAYS[way].build(at, amount)
