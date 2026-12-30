import { formatSpecText } from "../../constants"
import { getSpecIndex } from "../../specIndex"
import type { SpecSection } from "../../types"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn, useTimeout } from "ahooks"
import { memo, useState } from "react"

type CopyTextProps = {
  /** 規格書名稱 */
  title: string
  /** 規格內容 */
  sections: SpecSection[]
  /** 開頭總覽的純文字 */
  intro?: string
}

/** 複製全文：整份規格的純文字，步驟與條件組合全部展開 */
const CopyText = memo(({ title, sections, intro }: CopyTextProps) => {
  /** 複製結果，空字串是還沒按或已還原 */
  const [result, setResult] = useState("")

  useTimeout(() => setResult(""), result ? 1500 : undefined)

  /** 點複製 → 全文寫進剪貼簿 */
  const handleCopy = useMemoizedFn(async () => {
    try {
      await navigator.clipboard.writeText(
        formatSpecText(title, sections, getSpecIndex(sections), intro),
      )
      setResult("已複製")
    } catch {
      setResult("複製失敗")
    }
  })

  return (
    <MotionButton
      className="specPage-btn specPage-copyText"
      onClick={handleCopy}
    >
      {result || "複製全文"}
    </MotionButton>
  )
})

CopyText.displayName = "CopyText"

export default CopyText
