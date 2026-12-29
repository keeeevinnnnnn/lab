import type { SumWay } from "../PickSumDemo/constants"
import mineClub3 from "./images/mine-club-3.webp"
import mineDiamond5 from "./images/mine-diamond-5.webp"
import mineDiamondQ from "./images/mine-diamond-q.webp"
import mineHeart4 from "./images/mine-heart-4.webp"
import mineHeartK from "./images/mine-heart-k.webp"
import mineSpadeQ from "./images/mine-spade-q.webp"
import otherClub10 from "./images/other-club-10.webp"
import otherHeart8 from "./images/other-heart-8.webp"
import otherSpade9 from "./images/other-spade-9.webp"
import { formatThousand } from "@/utils/tool"
import { range } from "lodash"

/** 選了左邊還是右邊那一張 */
export type PickSide = "left" | "right"

/** 兩張牌，由左到右 */
export const PICK_SIDES: PickSide[] = ["left", "right"]

/**
 * 按下 CONFIRM 之後的結果：
 * win → 比另一張大，獎金加碼
 * lose → 比另一張小，拿原本的獎金
 * failed → 沒領到，關窗
 **/
export type PickResult = "win" | "lose" | "failed"

/** 這一次怎麼回：多久才回（ms）、什麼結果 */
export type PickAsk = { replyMs: number; result: PickResult }

/**
 * 走到哪一步：
 * entry → 入口窗，等按 GO
 * opening → 換成選牌窗，介紹 & 倒數
 * pick → 選一張、按 CONFIRM
 * reveal → 等結果、翻牌、出現結果
 * shown → 結果站穩了，等按 CONFIRM 關窗
 * closed → 窗關掉了
 **/
export type PickStep =
  "entry" | "opening" | "pick" | "reveal" | "shown" | "closed"

/** 一輪的牌面：自己那張贏的時候一張、輸的時候一張，另一張不管輸贏都同一張 */
export type PickFaces = Record<"win" | "lose" | "other", string>

/** 幾輪不同的牌面 */
export const PICK_FACE_ROUNDS: PickFaces[] = [
  { win: mineHeartK, lose: mineHeart4, other: otherSpade9 },
  { win: mineSpadeQ, lose: mineClub3, other: otherClub10 },
  { win: mineDiamondQ, lose: mineDiamond5, other: otherHeart8 },
]

/** 後端的三種回法，ms 是多久才回 */
// prettier-ignore
export const PICK_REPLIES: { value: PickResult; label: string; note: string; ms: number }[] = [
  { value: "win", label: "贏了", note: "自己的牌比較大，獎金往上加", ms: 1500 },
  { value: "lose", label: "輸了", note: "自己的牌比較小，照拿原本獎金", ms: 1500 },
  { value: "failed", label: "沒領到", note: "牌不翻，放回桌上，窗關掉", ms: 1500 },
]
/** 贏了之後，結算金額可以換的兩種出場，做法在「翻牌的結算金額」 */
export type PickSumWay = Extract<SumWay, "clash" | "camera">

/** 卡片上可以換的版本 */
// prettier-ignore
export const PICK_SUM_OPTIONS: { value: PickSumWay; label: string; note: string }[] = [
  { value: "camera", label: "1 鏡頭帶路", note: "贏了鏡頭先看獎金與加碼，再帶到下面的總額" },
  { value: "clash", label: "2 燈暗相撞", note: "贏了燈暗下來，獎金和加碼對撞，撞出總額" },
]
/** 默認的版本，對照頁與給開發的文字也用這一版 */
export const PICK_SUM_DEFAULT: PickSumWay = "camera"
/** 慢放時多久就回，等待才不會拖太長（ms） */
export const PICK_SLOW_REPLY_MS = 500

/** 原本的獎金，跟後面那張任務卡寫的一樣 */
const PICK_BONUS = 18
/** 贏了多加幾成（%） */
const PICK_BOOST = 80
/** 贏了總共拿多少 */
const PICK_TOTAL = PICK_BONUS * (1 + PICK_BOOST / 100)

/** 每一種結果拿到多少 */
export const PICK_REWARDS: Record<PickResult, number> = {
  win: PICK_TOTAL,
  lose: PICK_BONUS,
  failed: 0,
}

/** 會跑的數字切成幾格 */
export const PICK_ROLL_STEPS = 30

/** 金額的寫法 */
export const formatPickAmount = (value: number) => `₱${formatThousand(value)}`

/** 數字從多少跑到多少，每一格各是什麼字；前段跑得快、尾段慢下來 */
const getRoll = (from: number, to: number, format: (value: number) => string) =>
  range(PICK_ROLL_STEPS + 1).map((step) => {
    const done = 1 - (1 - step / PICK_ROLL_STEPS) ** 2
    return format(from + (to - from) * done)
  })

/** 原本的獎金與贏了的總額 → 窗裡會出現的所有金額 */
export const getPickFigures = (bonus: number, total: number) => ({
  bonus: formatPickAmount(bonus),
  total: formatPickAmount(total),
  /** 上面的獎金：開場從 0 跑到原本的獎金 → 贏了再跑到總額；最後兩格給一次換成總額用 */
  bonusRoll: [
    ...getRoll(0, bonus, formatPickAmount),
    ...getRoll(bonus, total, formatPickAmount),
    formatPickAmount(bonus),
    formatPickAmount(total),
  ],
  /** 結果的金額 */
  amountRolls: {
    win: getRoll(0, total, formatPickAmount),
    lose: getRoll(0, bonus, formatPickAmount),
  },
})
/** 窗裡會出現的所有金額 */
export type PickFigures = ReturnType<typeof getPickFigures>

/** 示範的金額 */
export const PICK_FIGURES = getPickFigures(PICK_BONUS, PICK_TOTAL)
/** 上面的獎金會依序出現的字 */
export const PICK_BONUS_ROLL = PICK_FIGURES.bonusRoll
/** 加碼幾成 */
export const PICK_BOOST_ROLL = getRoll(
  0,
  PICK_BOOST,
  (value) => `+${Math.round(value)}%`,
)
/** 結果的金額會依序出現的字 */
export const PICK_AMOUNT_ROLLS = PICK_FIGURES.amountRolls

/** 開場倒數 */
export const PICK_COUNTS = [3, 2, 1]
/** 贏了噴幾顆星火 */
export const PICK_SPARK_COUNT = 12
/** 輸了掉幾顆冰屑 */
export const PICK_FROST_COUNT = 4

/** 慢放的倍率 */
export const PICK_SLOW_RATE = 0.25
/** 自動播的時候，每一步先停多久再自己按下去（ms） */
export const PICK_AUTO_MS = { go: 1100, pick: 900, confirm: 800, close: 1600 }
/** 窗關掉多久後回到入口窗（ms） */
export const PICK_RESET_MS = 1800
