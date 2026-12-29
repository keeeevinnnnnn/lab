import type { CompareCondition, CompareWay } from "../../ComparePage/types"
import { PICK_LIFT } from "../animations"
import type { PickCardMotion } from "../plans/types"
import type { PickWay } from "./plans"

/** 五種做法，順序即編號 */
export const PICK_WAY_OPTIONS: (CompareWay & { value: PickWay })[] = [
  {
    value: "slam",
    label: "拿起拍下",
    desc: "拿在手上掂、掀牌角偷看；結果回來，兩張在空中翻完再一起拍下。",
    points: [
      { label: "沒領到時", text: "不翻，放回桌上、燈亮回來，再關窗。" },
      {
        label: "好在",
        text: "對手先翻、自己最後翻，懸念留到最後；只落定一次，落下就分出輸贏。",
      },
      {
        label: "代價",
        text: "對手的牌要多一套亮的牌面；贏了整個窗會推近，確認鈕較晚亮。",
      },
    ],
    isSuggested: true,
  },
  {
    value: "answer",
    label: "贏才拍下",
    desc: "對手那張先翻開，自己這張拿起來等；贏了一把拍下，輸了輕輕放。",
    points: [
      {
        label: "沒領到時",
        text: "對手那張翻開了就翻回去，自己這張放下，再關窗。",
      },
      { label: "好在", text: "先知道要贏過誰，落下那一刻就分得出贏和輸。" },
      {
        label: "代價",
        text: "贏輸各做一套；沒領到時，對手的牌可能已經亮過。",
      },
    ],
  },
  {
    value: "duel",
    label: "兩牌較勁",
    desc: "兩張撞在一起互相推，頂著翻開，大的順勢把小的推開。",
    points: [
      { label: "沒領到時", text: "不翻，各自退回原位，再關窗。" },
      { label: "好在", text: "兩張牌真的在比，輸贏看動作就懂。" },
      { label: "代價", text: "動作最多，輸的那張停下來是歪的。" },
    ],
  },
  {
    value: "focus",
    label: "推近揭曉",
    desc: "旁邊暗下來，鏡頭推近兩張牌；對手先翻，比完燈才亮。",
    points: [
      { label: "沒領到時", text: "不翻，燈亮回來、退回原位，再關窗。" },
      { label: "好在", text: "旁邊都暗掉，眼睛只會落在兩張牌上。" },
      { label: "代價", text: "不拍也不撞，想要熱鬧就不適合。" },
    ],
  },
  {
    value: "now",
    label: "現在這版",
    desc: "選的那張一直搖到結果回來，兩張前後腳翻開。",
    points: [
      { label: "沒領到時", text: "牌還在搖，窗就關掉了。" },
      { label: "好在", text: "正式專案已經是這樣，不用改。" },
      { label: "代價", text: "翻到一半只剩整塊顏色；輸了，輸的那張還是亮的。" },
    ],
  },
]

/** 可以換的條件：後端多久回（ms）、什麼結果 */
export const PICK_CONDITIONS: CompareCondition[] = [
  {
    key: "reply",
    label: "後端多久回",
    options: [
      { value: "200", label: "0.2 秒" },
      { value: "600", label: "0.6 秒" },
      { value: "1500", label: "1.5 秒" },
      { value: "4000", label: "4 秒" },
    ],
  },
  {
    key: "result",
    label: "結果",
    options: [
      { value: "win", label: "贏了" },
      { value: "lose", label: "輸了" },
      { value: "failed", label: "沒領到" },
    ],
  },
]

/** 播完後停在看到輸贏之後多久（ms），剛好那一刻有的牌還只剩一條線 */
export const PICK_POSE_LAG_MS = 30

/** 給開發的時間表：一張牌要列哪幾條軌道 */
export const PICK_DEV_TRACKS = [
  { key: "x", label: "左右位移（px，寬 390 時，往中間是正的）" },
  { key: "y", label: "上下位移（px，寬 390 時，往上是負的）" },
  { key: "tilt", label: "歪（度，順時針是正的）" },
  { key: "scale", label: "大小" },
  { key: "lift", label: "離桌多高" },
  { key: "angle", label: "翻面（度，0 是牌背，正負 180 都是牌面）" },
  { key: "shade", label: "變暗（蓋在牌上的黑色不透明度）" },
] as const satisfies { key: keyof PickCardMotion; label: string }[]

/** 給開發的時間表：數字怎麼讀 */
export const PICK_DEV_GUIDE = `- 翻面：繞牌中間那條直線轉，正的是右邊往裡、左邊往外，負的相反
- 離桌多高：1 是往上 ${PICK_LIFT.y}px、放大到 ${1 + PICK_LIFT.scale} 倍、影子往下 ${PICK_LIFT.shadow}px 全出來；跟「大小」同一刻都在變時，兩個倍數相乘
- 舉起來的那張蓋在人物、WIN BOOST 與另一張牌的上面
- 只走前幾 %：這一段走到一半就被下一段接走，從當下的樣子接著動`
