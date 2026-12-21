import {
  DAILY_SPEC_REF_PATTERN,
  isDailySpecLocalRef,
  stopDailySpecClick,
} from "../../constants"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { memo, type MouseEvent } from "react"

type RefProps = {
  /** 指向的小節編號 */
  no: string
  /** 點了這一頁有的小節 */
  onJump: (no: string) => void
}

/** 參照：這一頁有的可以點了跳過去，別章的只顯示 */
const Ref = memo(({ no, onJump }: RefProps) => {
  /** 點參照 → 跳到那個小節 */
  const handleClick = useMemoizedFn((event: MouseEvent) => {
    event.stopPropagation()
    onJump(no)
  })

  if (!isDailySpecLocalRef(no))
    return (
      <span
        className="specSection-ref specSection-ref--out"
        onClick={stopDailySpecClick}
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
  /** 點了這一頁有的小節 */
  onJump: (no: string) => void
}

/** 規格裡的一段文字 */
const Rich = memo(({ text, onJump }: RichProps) => (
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
            .split(DAILY_SPEC_REF_PATTERN)
            .map((part, i) =>
              i % 2 ? <Ref key={i} no={part} onJump={onJump} /> : part,
            )}
        </span>
      )
    })}
  </>
))

export default Rich
