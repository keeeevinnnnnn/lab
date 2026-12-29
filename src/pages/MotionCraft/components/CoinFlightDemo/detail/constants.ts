import type { CompareCondition, CompareWay } from "../../ComparePage/types"
import type { FlightWay } from "../constants"

/** 四種飛法，順序即編號 */
export const FLIGHT_WAY_OPTIONS: (CompareWay & { value: FlightWay })[] = [
  {
    value: "arc",
    label: "弧線落袋",
    desc: "往左上劃一道弧，過了最高點，掉進看板最左邊那堆金幣。",
    points: [
      { label: "感覺", text: "像把錢丟進錢堆，整條弧線都看得到。" },
      { label: "好在", text: "一路上不會蓋到金額，變多的那一下看得最清楚。" },
      {
        label: "代價",
        text: "金幣掉在最左邊，變多的金額在最右邊，要看兩個地方。",
      },
    ],
  },
  {
    value: "loop",
    label: "繞頂落入",
    desc: "從金額旁邊繞上去，高過它一截，再直直掉進去。",
    points: [
      { label: "感覺", text: "像投籃，先拋過頭，再直直掉進去。" },
      { label: "好在", text: "落點照舊是數字，上去時從它左邊繞過去。" },
      {
        label: "代價",
        text: "路線最繞；到最高點時會蓋過待領金額，約 0.2 秒。",
      },
    ],
  },
  {
    value: "dash",
    label: "蓄力直衝",
    desc: "先往下一沉，直直往上，從下面撞進金額。",
    points: [
      { label: "感覺", text: "像彈弓，一下就到，看板被往上頂一下。" },
      { label: "好在", text: "四種裡最快入帳，適合一次要領很多張。" },
      { label: "代價", text: "沒有拋錢的趣味；飛得快，路線不太看得清楚。" },
    ],
    isSuggested: true,
  },
  {
    value: "now",
    label: "原本那版",
    desc: "直直往上，衝過金額一截，再沿原路掉回來。",
    points: [
      { label: "感覺", text: "上去很趕，到最高點又慢下來，像飄著。" },
      { label: "好在", text: "看板完全不用動，做起來最簡單。" },
      {
        label: "代價",
        text: "上去時先蓋過金額；落下時縮小淡掉，沒有力道。",
      },
    ],
  },
]

/** 可以換的條件：從哪張卡起飛、看板原本有多少 */
export const FLIGHT_CONDITIONS: CompareCondition[] = [
  {
    key: "card",
    label: "領哪一張",
    options: [
      { value: "2", label: "最下面" },
      { value: "1", label: "中間" },
      { value: "0", label: "最上面" },
    ],
  },
  {
    key: "total",
    label: "看板原本有",
    options: [
      { value: "small", label: "₱0" },
      { value: "large", label: "₱12,580" },
    ],
  },
]

/** 每一種新飛法都一樣的規則，給開發看 */
export const FLIGHT_SHARED_RULE = `- 起飛那一刻要重新量一次起點與落點，頁面捲動過位置會變
- 起飛前沉下去時壓扁，衝出去的那一下拉長
- 碰到之前不淡掉；碰到後繼續縮進去才消失
- 金額在碰到的那一刻才開始往上跑，不要等金幣消失，也不要提早
- 連著領：每一枚金幣各飛各的
- 金額還在跑就又入帳一枚：從上一次的總額接著跑，看板的動畫從頭播`

/** 畫面怎麼擺，給開發看 */
export const FLIGHT_LAYOUT_RULE = `- 數字都是手機寬 390 時的 px，別的寬度一起乘上「實際寬 ÷ 390」
- 位移從領取鈕的中心算起，往右、往下是正的
- 金幣原本的大小：直徑 30
- 由下往上疊：看板 → 任務卡 → 飛的金幣
- 看板整塊一起動；今日已領那一列的金幣堆是另外一張圖，入帳時自己再跳一下
- 金幣起飛的那一刻，看板的待領金額直接換成剩下的數，不滾
- 光是一塊圓形漸層，只改大小與不透明度
- 系統設定減少動態時：不飛，按鈕直接換成已領取，金額直接換成新的`
