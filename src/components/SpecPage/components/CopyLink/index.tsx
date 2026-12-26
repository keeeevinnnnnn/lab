import { getSpecItemLink, stopSpecClick } from "../../constants"
import MotionButton from "@/components/MotionButton"
import { useMemoizedFn, useTimeout } from "ahooks"
import { memo, useState } from "react"

type CopyLinkProps = {
  /** 小節編號 */
  no: string
}

/** 複製這一節的連結：貼給別人打開就到這一節 */
const CopyLink = memo(({ no }: CopyLinkProps) => {
  /** 複製結果，空字串是還沒按或已還原 */
  const [result, setResult] = useState("")

  useTimeout(() => setResult(""), result ? 1500 : undefined)

  /** 點複製 → 這一節的網址寫進剪貼簿 */
  const handleCopy = useMemoizedFn(async () => {
    try {
      await navigator.clipboard.writeText(getSpecItemLink(no))
      setResult("已複製連結")
    } catch {
      setResult("複製失敗")
    }
  })

  return (
    <span title="複製這一節的連結" onClick={stopSpecClick}>
      <MotionButton className="specSection-copyLink" onClick={handleCopy}>
        {result || "#"}
      </MotionButton>
    </span>
  )
})

CopyLink.displayName = "CopyLink"

export default CopyLink
