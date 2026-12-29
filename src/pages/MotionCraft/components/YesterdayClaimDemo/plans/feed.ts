import { TRACK_EASE } from "../../../tracks"
import { defineYesterdayFlow } from "./chain"
import {
  enterYesterdayExtras,
  leaveYesterdayExtras,
  popYesterdayPrizes,
  popYesterdayView,
  shakeYesterdayDialog,
  switchYesterdayToday,
  YESTERDAY_CURVE,
} from "./moves"

const { step, quadOut } = TRACK_EASE
const { settle, back, soft, rise, fall, sway } = YESTERDAY_CURVE

/** 結果回來後，小豬把 ₱ 頂上去、₱ 翻到側面換成金幣（ms） */
const [KNOCK_AT, FLIP_AT] = [160, 235]
/** 金幣砸進小豬、小豬跳到最高、大金豬落地（ms） */
const [EAT_AT, TOP_AT, LAND_AT] = [505, 745, 875]
const TODAY = switchYesterdayToday(LAND_AT + 15)

/** 餵大金豬：小豬探頭等錢 → 把 ₱ 頂上去變成金幣 → 金幣砸下來，小豬吃到錢跳起來變大 → 落地震出今天的獎勵 */
export const YESTERDAY_FEED = defineYesterdayFlow({
  open: {
    readyAt: 400,
    endAt: 760,
    script: {
      mask: [
        [0, { opacity: 0 }],
        [180, { opacity: 1 }],
      ],
      dialog: [
        [0, { opacity: 0, scale: 0.88 }],
        [80, { opacity: 1, scale: 0.94 }],
        [240, { scale: 1 }, soft],
      ],
      ready: [
        [40, { opacity: 0, y: 12 }],
        [120, { opacity: 1 }],
        [220, { y: 0 }, settle],
        [330, {}],
        [380, { y: 4 }, settle],
        [500, { y: 0 }, sway],
      ],
      nameplate: [
        [0, { opacity: 0, scale: 0.3, y: 18 }],
        [110, { opacity: 1 }, step],
        [300, { scale: 1.05, y: -4 }, settle],
        [420, { scale: 1, y: 0 }, sway],
      ],
      caption: [[0, { opacity: 1 }]],
      amount: [
        [0, { opacity: 0, scale: 0.3, y: 52 }],
        [110, { opacity: 1 }, step],
        [320, { scale: 1.16, y: -6 }, settle],
        [480, { scale: 1, y: 0 }, sway],
      ],
      claim: [
        [240, { opacity: 0, scale: 0.7 }],
        [310, { opacity: 1 }],
        [480, { scale: 1 }, back],
      ],
      ...enterYesterdayExtras(180),
    },
  },
  press: {
    minMs: 300,
    endAt: 380,
    script: {
      claim: [
        [60, { scale: 0.92 }, settle],
        [200, { scale: 0.96, opacity: 0.45 }, settle],
      ],
      caption: [[90, { opacity: 0 }]],
      amount: [
        [60, { scale: 0.96, y: 1 }, settle],
        [260, { scale: 1.06, y: -17 }, back],
      ],
      pig: [
        [0, { opacity: 1, scale: 0.3, y: 26 }, step],
        [50, {}],
        [210, { scale: 0.54, y: 12, scaleX: 0.97, scaleY: 1.06 }, settle],
        [300, { y: 17, scaleX: 1.03, scaleY: 0.95 }, sway],
        [380, { scaleX: 1, scaleY: 1 }, sway],
      ],
    },
  },
  wait: {
    pig: [
      [120, { scaleX: 1.06, scaleY: 0.9 }, sway],
      [320, { y: 3, scaleX: 0.96, scaleY: 1.08 }, rise],
      [510, { y: 17, scaleX: 1, scaleY: 1 }, fall],
      [580, { scaleX: 1.05, scaleY: 0.92 }, settle],
      [700, { scaleX: 1, scaleY: 1 }, sway],
      [1000, {}],
    ],
    amount: [
      [320, { y: -23 }, sway],
      [660, { y: -17 }, sway],
      [1000, {}],
    ],
  },
  claimed: {
    readyAt: LAND_AT + 80,
    endAt: LAND_AT + 435,
    script: {
      claim: [[90, { opacity: 0, scale: 0.9 }]],
      amount: [
        [150, { scale: 1.36, y: -18 }, sway],
        [KNOCK_AT, { y: -16, scaleX: 1.05, scaleY: 0.92 }],
        [FLIP_AT, { y: -56, scaleX: 1, scaleY: 1.04, turnY: 90 }],
        [FLIP_AT, { opacity: 0 }, step],
      ],
      coin: [
        [0, { turnY: -90, scale: 0.95, y: 24 }],
        [FLIP_AT, { opacity: 1 }, step],
        [370, { turnY: 0, scale: 1.52, y: -18 }, quadOut],
        [410, { scale: 1.58, tilt: -10 }, sway],
        [
          EAT_AT,
          { x: -3, y: 112, scale: 1.18, scaleX: 0.92, scaleY: 1.1, tilt: 6 },
          fall,
        ],
        [EAT_AT, { opacity: 0 }, step],
      ],
      pig: [
        [85, { y: 21, scaleX: 1.08, scaleY: 0.86 }, sway],
        [180, { y: 9, scaleX: 0.94, scaleY: 1.12 }, rise],
        [295, { y: 17, scaleX: 1, scaleY: 1 }, fall],
        [340, { scaleX: 1.05, scaleY: 0.92 }, settle],
        [430, { y: 14, scaleX: 0.97, scaleY: 1.06 }, sway],
        [EAT_AT, { y: 17, scaleX: 1.02, scaleY: 0.97 }, sway],
        [560, { y: 20, scaleX: 1.28, scaleY: 0.68 }, settle],
        [
          TOP_AT,
          { scale: 1.04, y: -52, scaleX: 0.95, scaleY: 1.09, tilt: -5 },
          rise,
        ],
        [
          LAND_AT,
          { scale: 1, y: 0, scaleX: 0.98, scaleY: 1.05, tilt: 0 },
          fall,
        ],
        [930, { scaleX: 1.13, scaleY: 0.82 }, settle],
        [1055, { scaleX: 0.98, scaleY: 1.05 }, sway],
        [1175, { scaleX: 1, scaleY: 1 }, sway],
      ],
      nameplate: [
        [EAT_AT, {}],
        [550, { y: 5 }, settle],
        [570, {}],
        [735, { turnX: 86 }, fall],
        [735, { opacity: 0 }, step],
      ],
      dialog: [
        ...shakeYesterdayDialog(EAT_AT, 4),
        ...shakeYesterdayDialog(LAND_AT, 8),
      ],
      ...leaveYesterdayExtras(565),
      ...popYesterdayPrizes(LAND_AT + 55),
      ...TODAY,
      ready: [
        [EAT_AT, {}],
        [555, { y: 7 }, settle],
        [675, { y: 0 }, sway],
        ...TODAY.ready,
      ],
      view: popYesterdayView(LAND_AT + 30),
    },
  },
  failed: {
    toastAt: 160,
    script: {
      caption: [[140, { opacity: 1 }]],
      amount: [[140, { y: 0, scale: 1 }, sway]],
      pig: [
        [40, { y: 12 }, settle],
        [150, { y: 30, scale: 0.3 }, fall],
        [150, { opacity: 0 }, step],
      ],
    },
  },
})
