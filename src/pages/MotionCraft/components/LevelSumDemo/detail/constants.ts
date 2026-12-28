import { BELT_RULE } from "../../ClaimAllDemo/detail/plans/belt"
import type { CompareCondition, CompareWay } from "../../ComparePage/types"
import type { LevelWay } from "../constants"

/** 四種做法，順序即編號 */
export const LEVEL_WAY_OPTIONS: (CompareWay & { value: LevelWay })[] = [
  {
    value: "belt",
    label: "傳送帶",
    desc: "輪到的那一關在正中間放大，加完往左滑走，下一關從右邊補上。",
    points: [
      { label: "看得到什麼", text: "現在加到第幾關，前後各還有哪一關。" },
      { label: "好在", text: "幾關都放得下，跳號也能用；沿用現成的標籤圖。" },
      { label: "代價", text: "看不到一共幾關，中間幾關一閃而過。" },
    ],
    isSuggested: true,
  },
  {
    value: "swap",
    label: "一塊牌一直換",
    desc: "只有一塊牌，等級一直換，旁邊寫這一關加了多少。",
    points: [
      { label: "看得到什麼", text: "現在是第幾關、這一關加多少。" },
      { label: "好在", text: "5 關以內最清楚，每一筆錢哪來的都寫出來。" },
      { label: "代價", text: "關數多時換太快，加多少來不及看。" },
    ],
  },
  {
    value: "grid",
    label: "全部排開",
    desc: "領到的每一關都排出來，加到哪一關就亮哪一顆。",
    points: [
      { label: "看得到什麼", text: "一共幾關、加到哪裡，一眼看完。" },
      { label: "好在", text: "點亮一整排有收集完成的感覺。" },
      { label: "代價", text: "17 關要排兩行，字太小；要另外畫小牌子。" },
    ],
  },
  {
    value: "rest",
    label: "最多加三次",
    desc: "前兩關各加一次，第三拍把剩下的一次加完。",
    points: [
      { label: "看得到什麼", text: "前兩關，加上還剩幾關。" },
      { label: "好在", text: "不管幾關都一樣快，1 秒就播完。" },
      { label: "代價", text: "關數多時金額一次跳到底，看不出是逐關加的。" },
    ],
  },
]

/** 可以換的條件：一次領幾關 */
export const LEVEL_CONDITIONS: CompareCondition[] = [
  {
    key: "count",
    label: "一次領",
    options: [
      { value: "max", label: "17 關" },
      { value: "eight", label: "8 關" },
      { value: "three", label: "3 關" },
      { value: "one", label: "1 關" },
      { value: "skip", label: "跳號" },
    ],
  },
]

/** 每一種標籤怎麼排，給開發看；數字都是手機寬 390 時的 px */
export const LEVEL_WAY_RULES: Record<LevelWay, string> = {
  belt: BELT_RULE,
  swap: `- 等級與金額各疊成一長條，外面一個框一次露一格，換的時候瞬間換`,
  grid: `- 一行最多 9 顆，多的排到第二行；還沒輪到的是淡的`,
  rest: `- 超過 3 關只有三拍，第三顆換成「+ 剩下幾關」；還沒輪到的是淡的`,
}
