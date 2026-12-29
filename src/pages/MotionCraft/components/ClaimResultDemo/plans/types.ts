import type { TrackEase, TrackKey } from "../../../tracks"

/** 一樣東西在某一刻的樣子，位移都是手機寬 390 時的 px */
export type ResultPose = {
  opacity: number
  /** 離停好的位置多遠 */
  x: number
  y: number
  /** 大小 */
  scale: number
  /** 再乘上去的寬與高，壓扁拉長用 */
  scaleX: number
  scaleY: number
  /** 歪幾度，順時針是正的 */
  tilt: number
  /** 上下翻了幾個半圈 */
  flip: number
}

/** 一樣東西怎麼動，沒寫到的就是不動 */
export type ResultMotion = Partial<Record<keyof ResultPose, TrackKey[]>>

/** 到某一刻要變成的樣子，只寫有變的；走過去的曲線不給就是等速 */
export type ResultFrame = [
  ms: number,
  pose: Partial<ResultPose>,
  ease?: TrackEase,
]

/**
 * 畫面上會動的東西：
 * card → 領的那一張任務卡
 * next → 後面那一張
 * button → 領取鈕
 * stack → 卡片上的金幣堆
 * mask → 壓暗
 * shade → 金幣踩在卡片上的影子
 * chip → 正在變形的領取鈕
 * chipLeft、chipRight → 它的左半與右半
 * chipText → 它上面的字
 * dots → 它裡面等結果的三個點
 * dot0～2 → 其中一個點
 * ball → 領取鈕收成的圓
 * bomb → 領取鈕變成的炸彈
 * spark → 引信上的火花
 * shard0～7 → 炸開時飛出去的小金幣
 * window → 整個結果窗
 * bar → 寫金額的底框
 * barLeft、barRight → 它的左半與右半
 * scene → 椰子樹與夕陽
 * rays → 放射光
 * screen → X-BOMB 螢幕
 * girls → 三位女生
 * popCoin → 還在底框後面的金幣
 * coin → 金幣
 * coins → 金幣後面的那一枚與兩側的小金幣
 * coinStars → 金幣旁的星光
 * handStars → 指尖的星光
 * amount → 金額
 * toast → 沒領到的提示
 **/
export type ResultPart =
  | "card"
  | "next"
  | "button"
  | "stack"
  | "mask"
  | "shade"
  | "chip"
  | "chipLeft"
  | "chipRight"
  | "chipText"
  | "ball"
  | "bomb"
  | "spark"
  | `shard${number}`
  | "window"
  | "bar"
  | "barLeft"
  | "barRight"
  | "dots"
  | `dot${number}`
  | "scene"
  | "rays"
  | "screen"
  | "girls"
  | "popCoin"
  | "coin"
  | "coins"
  | "coinStars"
  | "handStars"
  | "amount"
  | "toast"

/** 每一樣東西一刻一刻的樣子 */
export type ResultFrames = Partial<Record<ResultPart, ResultFrame[]>>

/** 一段時間裡，每一樣東西各自怎麼動 */
export type ResultScene = Partial<Record<ResultPart, ResultMotion>>

/** 接上結果那一刻：已經等了多久（ms）、金額最大從幾倍開始 */
export type ResultReply = { heardAt: number; stampFrom: number }

/** 領到之後的時刻（ms）：看得到金額（從這裡開始點才算）、站穩（從這裡開始才收） */
export type ResultOpenTiming = { readMs: number; doneMs: number }

/** 沒領到之後的時刻（ms）：跳提示、可以再按、全部停下來 */
export type ResultFailTiming = {
  toastMs: number
  readyMs: number
  doneMs: number
}

/** 一種做法：按下領取後怎麼等、領到怎麼開窗、沒領到怎麼變回來 */
export type ResultWayPlan = {
  /** 結果在 replyMs 回來，哪一刻接下去（ms）；都從按下去算起 */
  getGoAt: (replyMs: number) => number
  /** 按下領取之後一直等，直到 until；從按下去算起 */
  wait: (until: number) => ResultScene
  /** 領到；從接上結果那一刻算起 */
  open: (reply: ResultReply) => ResultScene
  /** 領到之後的時刻 */
  getOpenTiming: (heardAt: number) => ResultOpenTiming
  /** 沒領到；從接上結果那一刻算起 */
  fail: (heardAt: number) => ResultScene
  /** 沒領到之後的時刻 */
  getFailTiming: (heardAt: number) => ResultFailTiming
  /** 給開發看的規則：等的時候、領到、沒領到 */
  rules: { wait: string; open: string; fail: string }
}
