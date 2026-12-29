import type { CompareCondition, CompareWay } from "../../ComparePage/types"
import type { SumWay } from "../constants"

/** 五種做法，順序即編號 */
export const SUM_WAY_OPTIONS: (CompareWay & { value: SumWay })[] = [
  {
    value: "clash",
    label: "燈暗相撞",
    desc: "燈暗下來，獎金和加碼飛到中間對撞，撞出總額再砸回原位。",
    points: [
      { label: "感覺", text: "最像中大獎，兩個數字撞成一個。" },
      { label: "好在", text: "旁邊全暗，一眼看懂總額怎麼來的。" },
      { label: "代價", text: "撞的時候會蓋住牌，確認鈕也要等 1.1 秒才亮。" },
      { label: "要改圖嗎", text: "不用，停下來跟設計稿一樣。" },
    ],
    isSuggested: true,
  },
  {
    value: "fall",
    label: "穿過加成",
    desc: "獎金掉下來，穿過正下方的 +80% 變成總額，再落到定位。",
    points: [
      { label: "感覺", text: "像彈珠掉下來，路線一條直的，很俐落。" },
      { label: "好在", text: "最早看到總額，牌和鈕都有反應。" },
      { label: "代價", text: "變成總額只有一瞬間，容易沒看到。" },
      { label: "要改圖嗎", text: "不用，停下來跟設計稿一樣。" },
    ],
  },
  {
    value: "stars",
    label: "星星灌滿",
    desc: "+80% 射出十二顆星，每到一顆金額就漲一截，漲滿爆開。",
    points: [
      { label: "感覺", text: "像在充能，看得到錢一截一截變多。" },
      { label: "好在", text: "多出來的錢是 +80% 送的，關係最清楚。" },
      { label: "代價", text: "中間的數字跳得快，讀不到每一截是多少。" },
      { label: "要改圖嗎", text: "不用，停下來跟設計稿一樣。" },
    ],
  },
  {
    value: "camera",
    label: "鏡頭帶路",
    desc: "鏡頭先推近獎金和加碼，再滑到下面，總額拍上去。",
    points: [
      { label: "感覺", text: "像電影運鏡，帶著眼睛一個一個看。" },
      { label: "好在", text: "字都留在原位，順序不會看漏。" },
      { label: "代價", text: "整個窗都在動，容易暈的人會不舒服。" },
      { label: "要改圖嗎", text: "不用，停下來跟設計稿一樣。" },
    ],
  },
  {
    value: "now",
    label: "算式版",
    desc: "先寫出獎金和加碼的算式，再一次拍下總額。",
    points: [
      { label: "感覺", text: "像在算帳，清楚，但不熱鬧。" },
      { label: "好在", text: "停下來還看得到算式，不會以為要再加一次。" },
      { label: "代價", text: "金額變大、換了字的樣式，會壓到牌的下緣。" },
      { label: "要改圖嗎", text: "要，金額的字跟設計稿不一樣。" },
    ],
  },
]

/** 可以換的條件：金額有多長 */
export const SUM_CONDITIONS: CompareCondition[] = [
  {
    key: "amount",
    label: "金額",
    options: [
      { value: "normal", label: "₱32.40" },
      { value: "large", label: "₱12,344.40" },
    ],
  },
]

/** 播完後停在結果的字出現後多久（ms），五種做法正好都走到一半 */
export const SUM_POSE_LAG_MS = 560

/** 畫面怎麼擺、數字怎麼讀，給開發看 */
export const SUM_DEV_GUIDE = `- 位置都是手機寬 390 時的 px，別的寬度一起乘上「實際寬 ÷ 390」
- 飛的獎金、飛的加碼、總額：位置從窗的左上角算到字的中心，窗是 368 × 508
- 其餘的（整個窗、兩張牌、上面兩格、CONFIRM）：位置是離原位多遠，都以自己的中心放大
- 由下往上疊：窗的底圖 → 兩張牌 → 結果的大字 → 壓暗牌與大字的那一層 → CONFIRM → 壓暗整個窗的那一層 → 飛的字 → 總額 → 噴開的星星
- 總額原本的樣子照設計稿：24px、特粗、黃字，停在 (184, 447)，不換字體也不換顏色
- 全部只動位置、大小、角度、不透明度
- 系統設定減少動態時：不飛，直接是最後的樣子`
