import type { CompareCondition, CompareWay } from "../../ComparePage/types"
import type { SceneWay } from "../enter/ways"

/** 四種做法，順序即編號 */
export const SCENE_WAY_OPTIONS: (CompareWay & { value: SceneWay })[] = [
  {
    value: "settle",
    label: "攤平回彈",
    desc: "整頁攤開，能領的錢先停好，兩頭攤過頭一點再彈回來。",
    points: [
      { label: "感覺", text: "像厚一點的紙甩開，最後有一下重量。" },
      { label: "好在", text: "核心不變；能領的錢不跟著彈，一停好就能讀。" },
      { label: "代價", text: "整頁多彈一下，比原本晚一點才全部停好。" },
    ],
  },
  {
    value: "popup",
    label: "立體書",
    desc: "紙先攤開，看板和任務卡再從紙上一塊塊立起來。",
    points: [
      { label: "感覺", text: "像翻開立體書，四種裡最有驚喜。" },
      { label: "好在", text: "紙跟東西分成兩層，看得出是頁面上的一塊塊內容。" },
      { label: "代價", text: "能領的錢晚一點才站正；一開始會先看到空的背景。" },
    ],
    isSuggested: true,
  },
  {
    value: "hero",
    label: "主視覺推近",
    desc: "整頁攤開的同時，主視覺從近處慢慢退回原位。",
    points: [
      { label: "感覺", text: "像鏡頭往後拉，活動的主角多留一會兒。" },
      { label: "好在", text: "活動名稱最搶眼，適合主視覺畫得好的活動。" },
      { label: "代價", text: "最晚停下來；眼睛會先往上，離領取鈕比較遠。" },
    ],
  },
  {
    value: "now",
    label: "原本那版",
    desc: "整頁從進度條往上下攤開，攤平就停。",
    points: [
      { label: "感覺", text: "乾淨俐落，停得很安靜。" },
      { label: "好在", text: "四種裡整頁最快停好。" },
      { label: "代價", text: "收尾沒有重量；金額一直是同一個數，少了開獎感。" },
    ],
  },
]

/** 只有一種進來的方式，沒有條件可以換 */
export const SCENE_CONDITIONS: CompareCondition[] = []
