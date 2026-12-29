import { defineTrackEase, TRACK_EASE } from "../../tracks"
import { defineYesterdayFlow } from "../YesterdayClaimDemo/plans/chain"
import { toYesterdayMotion } from "../YesterdayClaimDemo/plans/shared"
import type {
  YesterdayFrame,
  YesterdayPlan,
} from "../YesterdayClaimDemo/plans/types"
import { range } from "lodash"

/**
 * 會動的部分：
 * mask → 窗後面的壓暗
 * dialog → 整個窗的關
 * beam → 光束
 * cityLeft → 左邊的大樓
 * cityRight → 右邊的大樓
 * palmLeft → 左邊的椰子樹
 * palmRight → 右邊的椰子樹
 * girls → 三位女生
 * coin → 懸在投幣口上方的金幣，在金豬後面
 * coins → 兩側的金幣堆
 * list → 任務清單
 * pig → 金豬
 * yesterdayTop → 領取前標題的小字
 * yesterdayMain → 領取前標題的大字
 * todayTop → 領取後標題的小字
 * todayMain → 領取後標題的大字
 * starRing → 比 OK 指尖的星光
 * starLeft → 左邊的星光
 * starRight → 右邊的星光
 * amount → 金額
 * caption → 金額下面的一行小字
 * ready → 帶子 READY TO CLAIM
 * claimed → 帶子 REWARD CLAIMED
 * button → 按鈕，前後是同一顆
 * claimLabel → 按鈕上的 Claim
 * viewLabel → 按鈕上的 View Bonus & Missions
 * corner → 右上角關閉
 * toast → 沒領到的提示
 **/
export type BankPart =
  | "mask"
  | "dialog"
  | "beam"
  | "cityLeft"
  | "cityRight"
  | "palmLeft"
  | "palmRight"
  | "girls"
  | "coin"
  | "coins"
  | "list"
  | "pig"
  | "yesterdayTop"
  | "yesterdayMain"
  | "todayTop"
  | "todayMain"
  | "starRing"
  | "starLeft"
  | "starRight"
  | "amount"
  | "caption"
  | "ready"
  | "claimed"
  | "button"
  | "claimLabel"
  | "viewLabel"
  | "corner"
  | "toast"

/** 曲線 */
export const BANK_CURVE = {
  /** 一動就快，慢慢停 */
  settle: defineTrackEase(0.2, 0.8, 0.2, 1),
  /** 衝過頭一點點再回來 */
  back: defineTrackEase(0.25, 1.35, 0.45, 1),
  /** 往上跳，越來越慢 */
  rise: defineTrackEase(0.15, 0.7, 0.4, 1),
  /** 往下掉，越來越快 */
  fall: defineTrackEase(0.55, 0, 0.9, 0.45),
  /** 往旁邊飛的弧線，接近等速，快到了才慢下來 */
  arc: defineTrackEase(0.4, 0.25, 0.6, 1),
  /** 來回 */
  sway: defineTrackEase(0.45, 0, 0.55, 1),
}

const { step } = TRACK_EASE
const { settle, back, rise, fall, sway } = BANK_CURVE

/** 金幣掉進小豬之後離懸著的位置多遠（px），整枚被豬背擋住 */
const COIN_IN = 46
/** 比 OK 的指尖離金幣懸著的位置多遠（px） */
const FINGER = { x: -20, y: -150 }
/** 標題與帶子換字，往左推多遠（px），舊的剛好整個離開螢幕 */
const PUSH = 350
/** 結果回來後：第一個數字進小豬、最後一個進去、小豬吞下去（ms） */
const [FIRST_AT, LAST_AT, GULP_AT] = [245, 505, 585]
/** 結果回來後標題換字（ms）：REWARD CLAIMED 快到位了才換 */
const TITLE_AT = GULP_AT + 70
/** 小豬吃到最胖是幾倍 */
const FAT = 1.3
/**
 * 開窗時金額一個字一個字落下（ms）：
 * firstAt → 第一個字開始落
 * lagMs → 最後一個字最多比第一個晚多久，幾位數都一樣
 * gapMs → 兩個字最多隔多久，位數少的不會拖
 **/
const LETTER = { firstAt: 380, lagMs: 180, gapMs: 60 }

/** 從右邊滑進來，照標題速度線的方向 */
const slideIn = (at: number): YesterdayFrame[] => [
  [at, { opacity: 0, x: 180 }],
  [at + 110, { opacity: 1 }],
  [at + 340, { x: 0 }, settle],
]

/** 從下面冒出來站好 */
const popUp = (at: number): YesterdayFrame[] => [
  [at, { opacity: 0, y: 20, scale: 0.75 }],
  [at + 100, { opacity: 1 }],
  [at + 320, { y: 0, scale: 1 }, back],
]

/** 金額的一個字從上面落下來，著地壓一下 */
const dropLetter = (at: number): YesterdayFrame[] => [
  [at, { opacity: 0, y: -52, tilt: -8 }],
  [at + 80, { opacity: 1 }],
  [at + 200, { y: 0, tilt: 0 }, fall],
  [at + 245, { scaleX: 1.12, scaleY: 0.84 }, settle],
  [at + 310, { scaleX: 0.97, scaleY: 1.05 }, sway],
  [at + 370, { scaleX: 1, scaleY: 1 }, sway],
]

/** 指尖閃一下，金幣從那裡掉下來，停在投幣口上方 */
const dropCoin = (at: number): YesterdayFrame[] => [
  [at, { ...FINGER, scale: 0.3, tilt: -30, opacity: 0 }, step],
  [at + 60, { scale: 0.75, opacity: 1 }, settle],
  [at + 235, { x: 0, y: 5, scale: 1, tilt: 8 }, fall],
  [at + 290, { y: -4, tilt: -3 }, settle],
  [at + 350, { y: 0, tilt: 0 }, sway],
]

/** 星光閃一下 */
const flash = (at: number): YesterdayFrame[] => [
  [at, {}],
  [at + 90, { scale: 2.2, tilt: 45 }, settle],
  [at + 260, { scale: 1, tilt: 0 }, sway],
]

/** 舊的字往左推出螢幕，到了外面就收掉，關窗縮小時才不會被帶回來 */
const pushOut = (at: number): YesterdayFrame[] => [
  [at, {}],
  [at + 240, { x: -PUSH - 6 }, settle],
  [at + 320, { x: -PUSH }, sway],
  [at + 322, { opacity: 0 }, step],
]

/** 新的字貼在舊的後面，一起從右邊推進來 */
const pushIn = (at: number): YesterdayFrame[] => [
  [0, { x: PUSH }],
  [at, { opacity: 1 }, step],
  [at + 240, { x: -6 }, settle],
  [at + 320, { x: 0 }, sway],
]

/** 被小豬吞下去的那一下震得跳起來 */
const hop = (at: number, y: number, tilt = 0): YesterdayFrame[] => [
  [at, {}],
  [at + 85, { y: -y, tilt }, rise],
  [at + 205, { y: 0, tilt: 0 }, fall],
]

/** 投進小豬：按下先投那枚懸著的金幣 → 錢到了，數字一個一個跟著跳進去，小豬越吃越胖 → 吞下去，昨天被推走、今天進來 → 指尖放下今天的金幣 */
export const BANK_FLOW = defineYesterdayFlow<BankPart>({
  // 金額的字數每次不同，落下的時間另外照字數算
  open: {
    readyAt: 820,
    endAt: 1130,
    script: {
      mask: [
        [0, { opacity: 0 }],
        [180, { opacity: 1 }],
      ],
      // 開窗沒寫到的會當成看不見，不寫的話沒領到時整個窗會先消失
      dialog: [[0, { opacity: 1 }]],
      girls: [
        [0, { opacity: 0, y: 34, scale: 0.88 }],
        [110, { opacity: 1 }],
        [380, { y: 0, scale: 1 }, back],
      ],
      coins: popUp(0),
      list: popUp(40),
      pig: popUp(70),
      beam: [
        [100, { opacity: 0, scale: 0.7 }],
        [480, { opacity: 1, scale: 1 }, settle],
      ],
      palmLeft: [
        [130, { opacity: 0, tilt: -14 }],
        [240, { opacity: 1 }],
        [540, { tilt: 0 }, back],
      ],
      palmRight: [
        [130, { opacity: 0, tilt: 14 }],
        [240, { opacity: 1 }],
        [540, { tilt: 0 }, back],
      ],
      cityLeft: [
        [140, { opacity: 0, x: -26 }],
        [480, { opacity: 1, x: 0 }, settle],
      ],
      cityRight: [
        [140, { opacity: 0, x: 26 }],
        [480, { opacity: 1, x: 0 }, settle],
      ],
      yesterdayTop: slideIn(140),
      yesterdayMain: slideIn(180),
      ready: slideIn(660),
      caption: [
        [700, { opacity: 0 }],
        [840, { opacity: 1 }],
      ],
      button: [
        [700, { opacity: 0, y: 14 }],
        [820, { opacity: 1 }],
        [940, { y: 0 }, settle],
      ],
      claimLabel: [[0, { opacity: 1 }]],
      corner: [
        [200, { opacity: 0 }],
        [320, { opacity: 1 }],
      ],
      starRing: [[700, { opacity: 0 }], [740, { opacity: 1 }], ...flash(760)],
      starLeft: [
        [740, { opacity: 0 }],
        [860, { opacity: 1 }],
      ],
      starRight: [
        [780, { opacity: 0 }],
        [900, { opacity: 1 }],
      ],
      coin: [[0, { opacity: 0, ...FINGER }], ...dropCoin(780)],
    },
  },
  press: {
    minMs: 300,
    endAt: 380,
    script: {
      button: [
        [80, { scale: 0.95 }, settle],
        [180, { opacity: 0.55 }],
      ],
      coin: [
        [80, { x: 0, y: -10, scale: 1, tilt: 0 }, rise],
        [230, { y: COIN_IN }, fall],
      ],
      pig: [
        [205, {}],
        [260, { scaleX: 1.07, scaleY: 0.9 }, settle],
        [325, { scaleX: 0.98, scaleY: 1.04 }, sway],
        [380, { scaleX: 1, scaleY: 1 }, sway],
      ],
    },
  },
  wait: {
    pig: [
      [90, { tilt: -6, y: -3 }, rise],
      [180, { tilt: 0, y: 0 }, fall],
      [270, { tilt: 6, y: -3 }, rise],
      [360, { tilt: 0, y: 0 }, fall],
      [450, { tilt: -5, y: -2 }, rise],
      [540, { tilt: 0, y: 0 }, fall],
      [1000, {}],
    ],
  },
  claimed: {
    // 按鈕彈好才能按：前後兩顆在同一個位置，連點的人才不會直接按掉結果
    readyAt: GULP_AT + 240,
    endAt: GULP_AT + 430,
    script: {
      caption: [[120, { opacity: 0 }]],
      pig: [
        [110, { tilt: 0, y: 0, scaleX: 1, scaleY: 1 }, sway],
        [FIRST_AT, {}],
        [FIRST_AT + 40, { scale: 1.07, scaleX: 1.04, scaleY: 0.95 }, settle],
        [FIRST_AT + 85, { scaleX: 1, scaleY: 1 }, sway],
        [FIRST_AT + 125, { scale: 1.15, scaleX: 1.04, scaleY: 0.95 }, settle],
        [FIRST_AT + 170, { scaleX: 1, scaleY: 1 }, sway],
        [FIRST_AT + 215, { scale: 1.23, scaleX: 1.04, scaleY: 0.95 }, settle],
        [LAST_AT, { scale: FAT, scaleX: 1, scaleY: 1.02 }, sway],
        [GULP_AT, { scale: 1.12, scaleX: 1.2, scaleY: 0.8 }, fall],
        [GULP_AT + 90, { scale: 1, scaleX: 0.94, scaleY: 1.09 }, rise],
        [GULP_AT + 180, { scaleX: 1.03, scaleY: 0.97 }, sway],
        [GULP_AT + 270, { scaleX: 1, scaleY: 1 }, sway],
      ],
      ready: [
        [340, {}],
        [510, { y: -39 }, sway],
        [570, { y: -36 }, sway],
        ...pushOut(GULP_AT + 20),
      ],
      button: [
        [340, {}],
        [510, { y: -40 }, sway],
        [570, { y: -37 }, sway],
        [GULP_AT - 10, {}],
        [GULP_AT + 80, { opacity: 1, scale: 1.04 }, settle],
        [GULP_AT + 190, { scale: 1 }, sway],
      ],
      claimLabel: [
        [GULP_AT - 15, {}],
        [GULP_AT + 25, { opacity: 0 }],
      ],
      viewLabel: [
        [GULP_AT + 15, {}],
        [GULP_AT + 70, { opacity: 1 }],
      ],
      yesterdayTop: pushOut(TITLE_AT),
      yesterdayMain: pushOut(TITLE_AT + 30),
      todayTop: pushIn(TITLE_AT),
      todayMain: pushIn(TITLE_AT + 30),
      claimed: pushIn(GULP_AT + 20),
      list: hop(GULP_AT, 9, -5),
      coins: hop(GULP_AT, 4),
      girls: hop(GULP_AT + 15, 5),
      starRing: flash(GULP_AT + 20),
      coin: dropCoin(GULP_AT + 70),
    },
  },
  // 按鈕一路暗著到關窗，亮回來像在說可以再按一次
  failed: {
    toastAt: 330,
    script: {
      pig: [
        [80, { tilt: 0, y: 0, scaleX: 1.08, scaleY: 0.88 }, settle],
        [150, { scaleX: 0.95, scaleY: 1.09 }, rise],
        [260, { scaleX: 1, scaleY: 1 }, sway],
      ],
      coin: [
        [90, {}],
        [230, { y: -24, tilt: -16 }, rise],
        [330, { y: 3, tilt: 6 }, sway],
        [390, { y: 0, tilt: 0 }, sway],
      ],
      amount: [
        [30, {}],
        [80, { x: -6 }, sway],
        [140, { x: 5 }, sway],
        [200, { x: -3 }, sway],
        [260, { x: 0 }, sway],
      ],
    },
  },
})

/** 打開窗的時間表，count 是金額有幾個字，₱ 也算 */
export const getBankOpen = (count: number): YesterdayPlan => {
  const { firstAt, lagMs, gapMs } = LETTER
  /** 兩個字隔多久（ms） */
  const gap = Math.min(gapMs, lagMs / Math.max(1, count - 1))
  // 只有前面那一份落下，金豬後面那份照舊藏著
  const letters = range(count).map((index) => [
    `amount .bankWindow-letter:nth-child(${index + 1})`,
    toYesterdayMotion(dropLetter(firstAt + gap * index)),
  ])
  const { open } = BANK_FLOW
  return {
    ...open,
    motions: { ...open.motions, ...Object.fromEntries(letters) },
  }
}
