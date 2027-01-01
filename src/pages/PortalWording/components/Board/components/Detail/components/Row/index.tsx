import {
  PORTAL_DETAIL_GLYPHS,
  type PortalDetailGlyph,
} from "../../../../../../detailGlyphs"
import { PeekContext } from "@/components/SpecPage/peekContext"
import usePeekHost from "@/components/SpecPage/usePeekHost"
import clsx from "clsx"
import type { ReactNode } from "react"

type RowProps = {
  glyph: PortalDetailGlyph
  label: string
  /**
   * 要比其他列醒目的：
   * stop → 要先等別人的
   * ask → 先照改、還要問的
   * where → 去哪裡改，收成最底下一條
   */
  tone?: "stop" | "ask" | "where"
  children: ReactNode
}

/** 細節的一列：在講什麼 → 內容；裡面的字與連結在這一列下面打開 */
const Row = ({ glyph, label, tone, children }: RowProps) => {
  const { context, panel } = usePeekHost()

  return (
    <>
      <div className={clsx("detail-row", tone && `detail-row--${tone}`)}>
        <span className="detail-label">
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d={PORTAL_DETAIL_GLYPHS[glyph]} />
          </svg>
          {label}
        </span>
        <div className="detail-body">
          <PeekContext.Provider value={context}>
            {children}
          </PeekContext.Provider>
        </div>
      </div>

      {/* 打開的那一塊：有點開才顯示 */}
      {panel && <div className="detail-panel">{panel}</div>}
    </>
  )
}

export default Row
