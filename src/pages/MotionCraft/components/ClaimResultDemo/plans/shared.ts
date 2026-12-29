import { defineTrackEase, TRACK_EASE } from "../../../tracks"
import { RESULT_SHARDS } from "../constants"
import { RESULT_CURVE, toResultScene } from "./scenes"
import type { ResultFrame, ResultFrames, ResultScene } from "./types"

const { step, quadOut, quadIn } = TRACK_EASE
const { settle, back, rise, fall, sway, even, gather, open } = RESULT_CURVE

/** 按下去的那一下、兩頭收完的時刻（ms） */
const GATHER = { fromMs: 30, pressMs: 60, endMs: 160 }
/** 領取鈕兩頭收完的時刻（ms） */
export const GATHER_MS = GATHER.endMs
/** 領取鈕的一半多寬、底框的一半多寬（px） */
const HALF_WIDTH = { chip: 53, bar: 114 }
/** 底框每一半只露 keep 時，要各往中間推多少（px） */
export const getBarPush = (keep: number) => HALF_WIDTH.bar - keep
/** 底框剛被炸開或砸開時，左右兩半各往中間推多少（px） */
const BAR_CLOSED = getBarPush(60)
/** 躲在底框後面時往下多遠（px），整個被裁掉 */
const HIDE_Y = 152
/** 金額那一下之後，金幣到最高點、落下各要多久（ms） */
const COIN = { topMs: 190, landMs: 370 }
/** 金幣到最高點時的樣子，底框後面與前面的兩枚在這裡交接 */
const COIN_TOP = { y: -42, scale: 1.08, flip: 1 }
/** 提示照專案現有的 react-hot-toast：從上面多遠、多大落下來、多久（ms） */
const TOAST = { y: -72, scale: 0.6, opacity: 0.5, ms: 350 }
const TOAST_EASE = defineTrackEase(0.21, 1.02, 0.73, 1)
/** 卡片左右晃的位移（px）、一共多久（ms） */
const SHAKE = { x: [0, -5, 4, -3, 2.5, -1.2, 0], ms: 300 }
/** 按鈕重新打開要多久（ms） */
const REOPEN_MS = 220

/** 領取鈕壓一下 → 字不見，左右兩頭往中間收；keep 是收完後每一半還露多少（px） */
export const gatherButton = (keep: number): ResultFrames => ({
  button: [[0, { opacity: 0 }]],
  chipText: [
    [GATHER.fromMs, { opacity: 1, scaleX: 1 }],
    [GATHER.fromMs + 70, { opacity: 0, scaleX: 0.5 }],
  ],
  chip: [
    [0, { opacity: 1, scaleX: 1, scaleY: 1 }],
    [GATHER.pressMs, { scaleX: 0.96, scaleY: 0.84 }, settle],
    [GATHER.endMs, { scaleX: 1, scaleY: 1.06 }, sway],
  ],
  chipLeft: [
    [GATHER.fromMs, { x: 0 }],
    [GATHER.endMs, { x: HALF_WIDTH.chip - keep }, gather],
  ],
  chipRight: [
    [GATHER.fromMs, { x: 0 }],
    [GATHER.endMs, { x: keep - HALF_WIDTH.chip }, gather],
  ],
})

/** 沒領到：從收起來的樣子重新打開 → 換回真的領取鈕 */
export const reopenButton = (at: number): ResultFrames => ({
  chip: [
    [at, { opacity: 1, scaleX: 1.08, scaleY: 0.8 }, step],
    [at + 90, { scaleX: 0.98, scaleY: 1.1 }, settle],
    [at + REOPEN_MS, { scaleX: 1, scaleY: 1 }, sway],
    [at + REOPEN_MS, { opacity: 0 }, step],
  ],
  chipText: [
    [at + 70, { opacity: 0, scaleX: 0.6 }],
    [at + 190, { opacity: 1 }],
    [at + REOPEN_MS, { scaleX: 1 }, open],
  ],
  chipLeft: [[at + REOPEN_MS, { x: 0 }, open]],
  chipRight: [[at + REOPEN_MS, { x: 0 }, open]],
  button: [[at + REOPEN_MS, { opacity: 1 }, step]],
})
/** 開始打開到可以再按要多久（ms） */
export const REOPEN_READY_MS = REOPEN_MS

/** 卡片晃多久（ms） */
export const SHAKE_MS = SHAKE.ms

/** 沒領到：卡片左右晃 */
export const shakeCard = (at: number): ResultFrames => ({
  card: SHAKE.x.map((x, index) => [
    at + (SHAKE.ms * index) / (SHAKE.x.length - 1),
    { x },
  ]),
})

/** 沒領到：跳提示 */
export const dropToast = (at: number): ResultFrames => ({
  toast: [
    [at - 1, { opacity: 0, y: TOAST.y, scale: TOAST.scale }],
    [at, { opacity: TOAST.opacity }, step],
    [at + TOAST.ms, { opacity: 1, y: 0, scale: 1 }, TOAST_EASE],
  ],
})

/** 領到：畫面壓暗 */
export const DIM_PAGE: ResultFrames = {
  mask: [
    [0, { opacity: 0 }],
    [180, { opacity: 1 }],
  ],
}

/** 金額蓋上去：從大的縮到剛好，hitAt 是蓋到底的時刻 */
export const stampAmount = (from: number, hitAt: number): ResultFrames => ({
  amount: [
    [hitAt - 130, { opacity: 0, scale: from }],
    [hitAt - 110, { opacity: 1 }],
    [hitAt, { scale: 0.94 }, fall],
    [hitAt + 90, { scale: 1 }, sway],
  ],
})

/** 金額蓋到底的那一下：底框被壓扁，整個窗往下沉再回來 */
export const hitBar = (hitAt: number): ResultFrames => ({
  bar: [
    [hitAt, { scaleX: 1, scaleY: 1 }],
    [hitAt + 50, { scaleX: 1.04, scaleY: 0.88 }, settle],
    [hitAt + 180, { scaleX: 1, scaleY: 1 }, back],
  ],
  window: [
    [hitAt, { y: 0 }],
    [hitAt + 50, { y: 6 }, settle],
    [hitAt + 180, { y: 0 }, sway],
  ],
})

/** 炸開或砸中的那一刻：底框從中間往兩頭打開，金額往外彈出來 */
export const burstBar = (hitAt: number, stampFrom: number): ResultFrames => ({
  bar: [
    [hitAt - 1, { opacity: 0 }],
    [hitAt, { opacity: 1, x: 0, y: 0, scaleX: 1, scaleY: 0.6 }, step],
    [hitAt + 70, { scaleX: 1.05, scaleY: 1.12 }, settle],
    [hitAt + 190, { scaleX: 1, scaleY: 1 }, sway],
  ],
  barLeft: [
    [hitAt, { x: BAR_CLOSED }],
    [hitAt + 130, { x: 0 }, settle],
  ],
  barRight: [
    [hitAt, { x: -BAR_CLOSED }],
    [hitAt + 130, { x: 0 }, settle],
  ],
  amount: [
    [hitAt + 10, { opacity: 0, scale: 0.4 }],
    [hitAt + 25, { opacity: 1 }],
    [hitAt + 120, { scale: Math.min(stampFrom, 1.24) }, settle],
    [hitAt + 230, { scale: 1 }, sway],
  ],
  window: [
    [hitAt, { y: 0 }],
    [hitAt + 45, { y: 8 }, settle],
    [hitAt + 190, { y: 0 }, sway],
  ],
})

/** 炸開或砸中的那一刻：放射光衝出來，過頭一點再回到定稿大小 */
export const burstRays = (hitAt: number): ResultFrames => ({
  rays: [
    [hitAt - 1, { opacity: 0 }],
    [hitAt, { opacity: 1, scale: 0.3 }, step],
    [hitAt + 130, { scale: 1.22 }, settle],
    [hitAt + 330, { scale: 1 }, sway],
  ],
})

/** 放射光在人之後才慢慢張開 */
export const openRays = (hitAt: number): ResultFrames => ({
  rays: [
    [hitAt + 90, { opacity: 0, scale: 0.35 }],
    [hitAt + 150, { opacity: 1 }],
    [hitAt + 300, { scale: 1 }, settle],
  ],
})

/** 底框後面的人與景跳出來；椰子樹、螢幕各晚一點 */
export const raiseStage = (at: number): ResultFrames => {
  const [sceneAt, screenAt] = [at + 30, at + 50]
  return {
    girls: [
      [at - 1, { opacity: 0 }],
      [at, { opacity: 1, y: HIDE_Y, scaleY: 1.06 }, step],
      [at + 200, { y: -8 }, rise],
      [at + 290, { y: 0, scaleY: 0.985 }, sway],
      [at + 360, { scaleY: 1 }, sway],
    ],
    scene: [
      [sceneAt - 1, { opacity: 0 }],
      [sceneAt, { opacity: 1, y: 60 }, step],
      [sceneAt + 190, { y: -4 }, rise],
      [sceneAt + 270, { y: 0 }, sway],
    ],
    screen: [
      [screenAt - 1, { opacity: 0 }],
      [screenAt, { opacity: 1, y: 58, tilt: 14 }, step],
      [screenAt + 190, { y: -6, tilt: -5 }, rise],
      [screenAt + 280, { y: 0, tilt: 0 }, sway],
    ],
  }
}

/** 金幣從底框後面被頂上來 → 最高點換到底框前面 → 落在底框上 */
export const popCoin = (hitAt: number): ResultFrames => {
  const [fromAt, topAt, landAt] = [
    hitAt + 20,
    hitAt + COIN.topMs,
    hitAt + COIN.landMs,
  ]
  return {
    popCoin: [
      [fromAt - 1, { opacity: 0 }],
      [fromAt, { opacity: 1, y: 48, scale: 0.8, flip: 0 }, step],
      [topAt, { y: COIN_TOP.y, scale: COIN_TOP.scale }, quadOut],
      [topAt, { flip: COIN_TOP.flip }, even],
      [topAt + 1, { opacity: 0 }, step],
    ],
    coin: [
      [topAt - 1, { opacity: 0 }],
      [topAt, { opacity: 1, x: 0, ...COIN_TOP }, step],
      [landAt, { y: 0, scale: 1 }, quadIn],
      [landAt, { flip: 2 }, even],
    ],
  }
}

/** 星光亮出來 */
const twinkle = (at: number): ResultFrame[] => [
  [at, { opacity: 0, scale: 0.5 }],
  [at + 40, { opacity: 1 }],
  [at + 110, { scale: 1.15 }, settle],
  [at + 190, { scale: 1 }, sway],
]

/** 金幣落到底框上：自己壓扁再彈回來，其餘的小東西跟著出來 */
export const landCoin = (hitAt: number): ResultFrames => {
  const at = hitAt + COIN.landMs
  return {
    window: [
      [at, { y: 0 }],
      [at + 50, { y: 3 }, settle],
      [at + 170, { y: 0 }, sway],
    ],
    coin: [
      [at, { scaleX: 1, scaleY: 1 }],
      [at + 50, { scaleX: 1.14, scaleY: 0.84 }, settle],
      [at + 170, { scaleX: 1, scaleY: 1 }, back],
    ],
    coins: [
      [at, { opacity: 0, scale: 0.72 }],
      [at + 25, { opacity: 1 }],
      [at + 160, { scale: 1 }, back],
    ],
    coinStars: twinkle(at + 10),
    handStars: twinkle(at + 10),
  }
}
/** 金幣到最高點、落下，各在那一下之後多久（ms） */
export const COIN_TOP_MS = COIN.topMs
export const COIN_LAND_MS = COIN.landMs
/** 那一下之後多久全部站穩（ms） */
export const REST_MS = COIN.landMs + 200

/** 點一下或時間到之後多久收完（ms） */
export const RESULT_CLOSE_MS = 720

/** 收窗：人躲回底框後面，零碎的先不見 → 底框帶著金額收掉 → 領完的卡沉下去 → 後面那一張補上來 */
export const RESULT_CLOSE: ResultScene = toResultScene(
  {
    girls: [[130, { y: HIDE_Y }, fall]],
    scene: [[120, { y: 60 }, fall]],
    screen: [[120, { y: 58 }, fall]],
    rays: [[90, { opacity: 0 }]],
    popCoin: [[60, { opacity: 0 }]],
    coins: [[70, { opacity: 0 }]],
    coinStars: [[50, { opacity: 0 }]],
    handStars: [[50, { opacity: 0 }]],
    shade: [[30, { opacity: 0 }]],
    bomb: [[30, { opacity: 0 }]],
    dots: [[30, { opacity: 0 }]],
    barLeft: [[80, { x: 0 }, settle]],
    barRight: [[80, { x: 0 }, settle]],
    window: [
      [110, { opacity: 1, scale: 1 }],
      [210, { opacity: 0, scale: 0.84 }, fall],
    ],
    mask: [
      [80, { opacity: 1 }],
      [280, { opacity: 0 }],
    ],
    card: [
      [150, { opacity: 1, y: 0 }],
      [320, { opacity: 0 }],
      [360, { y: 28 }, fall],
    ],
    next: [
      [320, { x: 0 }],
      [RESULT_CLOSE_MS, { x: -258 }, settle],
    ],
  },
  Object.fromEntries(
    RESULT_SHARDS.map((_, index) => [
      `shard${index}`,
      [[60, { opacity: 0 }]] satisfies ResultFrame[],
    ]),
  ),
)
