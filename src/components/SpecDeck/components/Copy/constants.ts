import type { SpecScope } from "@/components/SpecPage/handoff/types"

/** 複製多少，照面板上的順序 */
export const COPY_SCOPES: { value: SpecScope["kind"]; label: string }[] = [
  { value: "item", label: "這一節" },
  { value: "section", label: "這一章" },
  { value: "all", label: "整份" },
]

/** 「已複製」停多久（ms） */
export const COPY_DONE_MS = 2200

/** 這一版的日期，打包時寫進來 */
export const COPY_DATE = import.meta.env.VITE_SPEC_DATE ?? ""

/** 多長，超過一萬字寫成幾萬字 */
export const getCopyLength = ({ length }: string) =>
  length < 10000
    ? `${length.toLocaleString()} 字`
    : `${(length / 10000).toFixed(1)} 萬字`
