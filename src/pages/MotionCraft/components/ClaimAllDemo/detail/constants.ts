import type {
  CompareCondition,
  CompareConfig,
  CompareNote,
  CompareWay,
} from "../../ComparePage/types"
import {
  CLAIM_ALL_BIG,
  CLAIM_ALL_SMALL,
  CLAIM_ALL_TOAST_MS,
} from "../constants"
import type { ClaimAllMotion, ClaimAllPart } from "../plans/types"
import type { ClaimAllWay } from "./plans"

/** 五種做法，順序即編號 */
export const CLAIM_ALL_WAY_OPTIONS: (CompareWay & { value: ClaimAllWay })[] = [
  {
    value: "stack",
    label: "逐關加總",
    desc: "金額一關一關往上加；按 CONFIRM，窗往上走，錢直接進看板。",
    points: [
      {
        label: "等的時候",
        text: "按鈕變淡；超過 0.35 秒，任務卡由下往上輪流抬。",
      },
      {
        label: "好在",
        text: "加到哪一關，那一關就滑到正中間，總額怎麼來的很清楚。",
      },
      { label: "代價", text: "新的做法裡最晚看到總額；數字要拆層。" },
    ],
    isSuggested: true,
  },
  {
    value: "carry",
    label: "數字搬家",
    desc: "數字從入口掉進窗裡；按 CONFIRM，窗收起來，它自己飛進看板。",
    points: [
      {
        label: "等的時候",
        text: "旁邊暗掉只留入口；超過 0.35 秒，金額的字開始輪流跳。",
      },
      { label: "好在", text: "同一個數字從入口走到看板，錢去哪了很清楚。" },
      {
        label: "代價",
        text: "最費工：窗要拆成圖與數字兩層，還要量入口與看板的位置。",
      },
    ],
  },
  {
    value: "pop",
    label: "吐出吞進",
    desc: "入口把窗吐出來；按 CONFIRM，整個窗縮進看板的數字裡。",
    points: [
      {
        label: "等的時候",
        text: "入口整塊壓扁；超過 0.35 秒，開始一鬆一緊憋著。",
      },
      {
        label: "好在",
        text: "入口吐出來、看板吞進去，一看就懂；窗整張一起動，不用拆層。",
      },
      { label: "代價", text: "整張圖跟著拉長縮短，圖上有人臉時會變形一下。" },
    ],
  },
  {
    value: "light",
    label: "燈光帶路",
    desc: "燈收掉，窗才浮出來；按 CONFIRM，燈落在看板與入口，錢推過去。",
    points: [
      {
        label: "等的時候",
        text: "旁邊暗掉只留入口；超過 0.35 秒，旁邊開始一明一暗。",
      },
      { label: "好在", text: "東西動得最少，眼睛跟著燈走就好。" },
      { label: "代價", text: "最安靜，領到一大筆時不夠熱鬧。" },
    ],
  },
  {
    value: "now",
    label: "從 0 跑上去",
    desc: "領到才開窗，金額從 0 跑上去，寫完字 CONFIRM 才出現。",
    points: [
      { label: "等的時候", text: "畫面完全沒有變化。" },
      { label: "好在", text: "正式專案已經是這樣，不用改。" },
      { label: "代價", text: "領到後兩秒多才能按，連著開窗時每次都要等。" },
    ],
  },
]

/** 可以換的條件：後端多久回（ms）、一共領多少、有沒有領到 */
export const CLAIM_ALL_CONDITIONS: CompareCondition[] = [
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
    key: "amount",
    label: "一共領",
    options: [
      { value: "small", label: "₱54" },
      { value: "large", label: "₱12,580" },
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

/** 沒領到時每一種怎麼回到原樣 */
const CLAIM_ALL_FAILED_NOTES: Record<
  ClaimAllWay,
  { desc: string; text: string }
> = {
  stack: {
    desc: "沒領到就不開窗：按鈕彈回來，入口晃一下，跳提示。",
    text: "抬到一半的卡先放回去；按鈕彈回來就能再按。",
  },
  carry: {
    desc: "沒領到就不開窗：旁邊的燈打開，入口晃一下，跳提示。",
    text: "跳到一半的字先落回去；按鈕彈回來就能再按。",
  },
  pop: {
    desc: "沒領到就不開窗：入口彈回原樣，按鈕晃一下，跳提示。",
    text: "只有按鈕在晃，入口整塊不晃；彈回來就能再按。",
  },
  light: {
    desc: "沒領到就不開窗：旁邊的燈打開，入口晃一下，跳提示。",
    text: "從當下的亮度接著亮回來；按鈕彈回來就能再按。",
  },
  now: {
    desc: "沒領到就不開窗，只跳提示。",
    text: "除了提示，畫面上什麼都沒動。",
  },
}

/** 說明跟著結果換：沒領到時只講怎麼等、怎麼回到原樣 */
export const getClaimAllNote = ({
  way,
  ask,
}: CompareConfig): CompareNote | undefined => {
  const option = CLAIM_ALL_WAY_OPTIONS.find((item) => item.value === way)
  if (!option || ask.result !== "failed") return undefined
  const { desc, text } = CLAIM_ALL_FAILED_NOTES[option.value]
  return { desc, points: [option.points[0], { label: "沒領到時", text }] }
}

/** 給開發的時間表：畫面上有哪幾樣東西 */
export const CLAIM_ALL_DEV_PARTS: { key: ClaimAllPart; label: string }[] = [
  { key: "button", label: "領取全部的按鈕" },
  { key: "panel", label: "入口整塊" },
  { key: "unclaimed", label: "入口的待領金額" },
  { key: "panelLight", label: "壓暗，只留入口亮著" },
  { key: "mask", label: "窗後面的壓暗" },
  { key: "window", label: "整個窗（金額跟著一起動）" },
  { key: "picture", label: "窗的圖（金額不跟著動）" },
  { key: "amount", label: "窗裡的金額，整組" },
  { key: "won", label: "YOU HAVE WON!" },
  { key: "shine", label: "掃過 YOU HAVE WON! 的光" },
  { key: "confirm", label: "CONFIRM" },
  { key: "topLight", label: "壓暗，只留看板與入口亮著" },
  { key: "board", label: "看板整塊" },
  { key: "total", label: "看板的今日已領" },
  { key: "glow", label: "看板的今日已領後面的光" },
  { key: "figure", label: "看板上的角色，沒有角色就不做" },
  { key: "toast", label: "沒領到的提示" },
]

/** 給開發的時間表：一樣東西要列哪幾條軌道 */
export const CLAIM_ALL_DEV_TRACKS: {
  key: Exclude<keyof ClaimAllMotion, "row">
  label: string
}[] = [
  { key: "opacity", label: "不透明度" },
  { key: "x", label: "左右位移（px）" },
  { key: "y", label: "上下位移（px）" },
  { key: "scale", label: "大小" },
  { key: "wide", label: "寬再乘多少" },
  { key: "tall", label: "高再乘多少" },
  { key: "wipe", label: "從左邊露出多少" },
]

const { total, unclaimed } = CLAIM_ALL_SMALL
const { top, height } = CLAIM_ALL_BIG

/** 畫面怎麼擺，給開發看；數字都是手機寬 390 時的 px */
export const CLAIM_ALL_LAYOUT_RULE = `- 別的寬度：位置、大小與位移一起乘上「實際寬 ÷ 390」
- 窗 368 × 522，左右置中，上緣在 39；窗裡的金額一個字高 ${height}，上下中線在 ${top + height / 2}
- 看板的今日已領：字 ${total.size}，右緣在 ${total.right}、上下中線在 ${total.y}；入口的待領金額：字 ${unclaimed.size}，右緣在 ${unclaimed.right}、上下中線在 ${unclaimed.y}
- 由下往上疊：整頁 → 壓暗 → 窗的圖（YOU HAVE WON! 與 CONFIRM 都在這一層）→ 窗裡的金額 → 提示
- 壓暗是黑色。只留入口亮著時，亮的那一塊是圓角矩形：左 13、上 157、364 × 166、圓角 20；只留看板與入口時從畫面頂端亮到 323
- 放大縮小都以自己的正中間為準，除了看板的今日已領是右邊不動、往左長，看板上的角色是底邊不動
- 看板的今日已領後面的光：104 × 64 的橢圓，正中間在 (310, 98)，淡黃往外淡到透明，疊在字的下面
- 沒領到的提示用專案原本的提示元件，長相與停多久照它的；這裡停 ${CLAIM_ALL_TOAST_MS / 1000} 秒
- 系統設定減少動態時，位移與縮放都拿掉，只留淡入淡出；金額直接是總額，看板與入口直接換成新的`
