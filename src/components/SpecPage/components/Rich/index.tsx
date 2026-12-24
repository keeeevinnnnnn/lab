import { SPEC_REF_PATTERN, stopSpecClick } from "../../constants"
import { useSpec } from "../../context"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { memo, type MouseEvent } from "react"

type RefProps = {
  /** 指向的小節編號 */
  no: string
}

/** 參照：這一頁有的可以點了跳過去，別章的只顯示 */
const Ref = memo(({ no }: RefProps) => {
  /** 這一頁有的小節編號 & 跳過去 */
  const { localRefs, onJump } = useSpec()

  /** 點參照 → 跳到那個小節，記下是從哪一列點的 */
  const handleClick = useMemoizedFn((event: MouseEvent<HTMLElement>) => {
    event.stopPropagation()
    onJump(no, { el: event.currentTarget.closest("tr, li, p") })
  })

  if (!localRefs.has(no))
    return (
      <span
        className="specSection-ref specSection-ref--out"
        onClick={stopSpecClick}
      >
        見 {no}
      </span>
    )

  return (
    <button type="button" className="specSection-ref" onClick={handleClick}>
      見 {no}
    </button>
  )
})

type RichProps = {
  /** 規格文字：\n 換行，行首「· 」是條列，[[編號]] 是參照 */
  text: string
}

/** 規格裡的一段文字 */
const Rich = memo(({ text }: RichProps) => (
  <>
    {text.split("\n").map((line, index) => {
      const isBullet = line.startsWith("· ")
      return (
        <span
          key={index}
          className={clsx(
            "specSection-line",
            isBullet && "specSection-line--bullet",
          )}
        >
          {(isBullet ? line.slice(2) : line)
            .split(SPEC_REF_PATTERN)
            .map((part, i) => (i % 2 ? <Ref key={i} no={part} /> : part))}
        </span>
      )
    })}
  </>
))

export default Rich
