import type { CompareCondition, CompareWay } from "../../ComparePage/types"
import type { ClaimPlan, ClaimWay } from "./plans"

/** 八種做法，順序即編號 */
export const CLAIM_WAY_OPTIONS: (CompareWay & { value: ClaimWay })[] = [
  {
    value: "split",
    label: "空中分開",
    desc: "往上拋，在最高點分開：空殼掉回原位變成已領，金幣直直往上衝進看板。",
    points: [
      {
        label: "沒領到時",
        text: "不分開，往下掉的途中翻回圓，落地打開變回按鈕。",
      },
      { label: "好在", text: "按鈕留在原位、金幣飛走，兩件事各自交代清楚。" },
      {
        label: "代價",
        text: "還不知道結果就先變金幣，沒領到要收回去；等結果時會蓋住進度；灰色圓像石頭。",
      },
    ],
    isSuggested: true,
  },
  {
    value: "hop",
    label: "落地彈走",
    desc: "跳一下，在空中翻成金幣，落回原位壓扁，再彈上去。",
    points: [
      { label: "沒領到時", text: "也是同一跳，落地打開變回按鈕。" },
      {
        label: "好在",
        text: "起點、落點、失敗都在原位；沒領到時最快能再按。",
      },
      {
        label: "代價",
        text: "第一跳蓋住進度約 0.3 秒；後端慢時，結果回來約 350 ms 才飛走。",
      },
    ],
  },
  {
    value: "toss",
    label: "拋起就走",
    desc: "往上拋，在最高點翻出金幣，直接從那裡飛走。",
    points: [
      { label: "沒領到時", text: "從最高點掉回原位，再打開變回按鈕。" },
      { label: "好在", text: "動作最少，連著領很多張也不煩。" },
      {
        label: "代價",
        text: "等結果時一直蓋住右上角的進度；金幣飛走前，原位是空的。",
      },
    ],
  },
  {
    value: "flip",
    label: "高拋翻轉",
    desc: "拋得比較高，上下翻兩圈半，在最高點翻出金幣再飛走。",
    points: [
      { label: "沒領到時", text: "從最高點掉回原位，再打開變回按鈕。" },
      { label: "好在", text: "拋得最高，八種裡最熱鬧。" },
      { label: "代價", text: "拋太高，會蓋住右上角的進度。" },
    ],
  },
  {
    value: "whirl",
    label: "原地加速",
    desc: "停在半空越轉越快，轉到最快時甩出去。",
    points: [
      { label: "沒領到時", text: "慢下來，落回原位，打開變回按鈕。" },
      {
        label: "好在",
        text: "後端慢時平均最快飛走，結果回來後約 190 ms。",
      },
      {
        label: "代價",
        text: "金幣最多只露 100 ms 就走，看不出按鈕變成了錢。",
      },
    ],
  },
  {
    value: "press",
    label: "壓住放開",
    desc: "像彈簧一樣往下壓住，結果一回來就放開彈走；等很久時一鬆一緊地撐著。",
    points: [
      { label: "沒領到時", text: "鬆開，變回按鈕。" },
      { label: "好在", text: "幾乎不離開原位，不會蓋住卡片上的字。" },
      {
        label: "代價",
        text: "金幣貼在卡片底邊將近半秒，看起來像卡住了。",
      },
    ],
  },
  {
    value: "slow",
    label: "原版放慢",
    desc: "卡片原本的變形，整段放慢 1.3 倍。",
    points: [
      { label: "沒領到時", text: "金幣翻回圓，打開變回按鈕。" },
      { label: "好在", text: "跟卡片原本的變形一樣，只改速度。" },
      {
        label: "代價",
        text: "還不知道結果就先變金幣，沒領到要收回去。",
      },
    ],
  },
  {
    value: "now",
    label: "原本那版",
    desc: "卡片原本的變形，原本的速度。",
    points: [
      { label: "沒領到時", text: "金幣翻回圓，打開變回按鈕。" },
      { label: "好在", text: "後端 0.2 秒就回時，八種裡最早飛走。" },
      {
        label: "代價",
        text: "太快，來不及看清楚；沒領到也要把金幣收回去。",
      },
    ],
  },
]

/** 可以換的條件：後端多久回（ms）、有沒有領到 */
export const CLAIM_CONDITIONS: CompareCondition[] = [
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
      { value: "claimed", label: "領到" },
      { value: "failed", label: "沒領到" },
    ],
  },
]

/** 沒領到的那個選項 */
export const CLAIM_FAILED = "failed"

/** 過渡至少要這麼久（ms），不到就在小格上提醒 */
export const CLAIM_MIN_MS = 700

/** 給開發的時間表：變形的那一顆要列哪幾條軌道 */
export const CLAIM_DEV_TRACKS = [
  { key: "gather", label: "兩頭往中間收（0 是按鈕，1 是圓）" },
  { key: "y", label: "上下位移（px，寬 390 時，往上是負的）" },
  { key: "x", label: "左右位移（px，寬 390 時）" },
  { key: "angle", label: "翻面（度，每 180 度換一面）" },
  { key: "scaleX", label: "左右縮放" },
  { key: "scaleY", label: "上下縮放" },
  { key: "opacity", label: "透明度" },
] as const satisfies { key: keyof ClaimPlan; label: string }[]

/** 給開發的時間表：已領取的按鈕要列哪幾條軌道 */
export const CLAIM_DEV_CLAIMED_TRACKS = [
  { key: "gather", label: "已領取的按鈕往兩邊打開（1 是圓，0 是按鈕）" },
  { key: "y", label: "已領取的按鈕上下位移（px）" },
  { key: "scaleX", label: "已領取的按鈕左右縮放" },
  { key: "scaleY", label: "已領取的按鈕上下縮放" },
  { key: "shade", label: "整張卡變暗（0 是原本，1 是全暗）" },
] as const satisfies {
  key: keyof NonNullable<ClaimPlan["claimed"]>
  label: string
}[]

/** 沒領到的提示淡入或淡出要多久（ms） */
export const CLAIM_TOAST_MS = 180

/** 給開發的時間表最後一段：八種都一樣的做法 */
export const CLAIM_DEV_RULES = `沒領到的提示
- 跟按鈕打開同一刻開始，淡入 ${CLAIM_TOAST_MS}
- 停多久、怎麼收，看卡片上的「給開發」

怎麼換面
- 只在側過來、看不到面的那一刻換成金幣，換的那一下看不出來
- 斜切的按鈕收不出圓：收到 55% 開始淡入一顆同色的圓，85% 完全蓋住；打開時倒過來
- 往兩邊打開到九成寬時，左右兩半換成整張按鈕圖，一起撐到原本的寬度
- 按鈕怎麼切、金幣怎麼疊，看卡片上的「給開發」`
