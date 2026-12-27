import type { CaptionFoldVariant } from "../../types"

/** 主體移動時下方說明怎麼換 */
// prettier-ignore
export const CAPTION_FOLD_OPTIONS: { value: CaptionFoldVariant; label: string; note: string }[] = [
  { value: "settle", label: "A 停好才展開", note: "圖卡一動說明就收起，圖卡停好後新的說明才展開" },
  { value: "instant", label: "B 同時換", note: "對照用：圖卡還在滑，說明就已經換成新的" },
]

/** 假圖卡與各自的說明 */
// prettier-ignore
export const CAPTION_FOLD_ITEMS: { value: number; title: string; caption: string }[] = [
  { value: 0, title: "Bronze", caption: "Daily cashback 0.3%, weekly bonus ₱100" },
  { value: 1, title: "Silver", caption: "Daily cashback 0.5%, weekly bonus ₱300" },
  { value: 2, title: "Gold", caption: "Daily cashback 0.8%, weekly bonus ₱800" },
  { value: 3, title: "Platinum", caption: "Daily cashback 1.0%, weekly bonus ₱2,000" },
  { value: 4, title: "Diamond", caption: "Daily cashback 1.2%, weekly bonus ₱5,000" },
]
