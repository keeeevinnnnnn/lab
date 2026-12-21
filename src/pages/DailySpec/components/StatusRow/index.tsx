import { DAILY_SPEC_STATUS_LABEL } from "../../constants"
import type { DailySpecRow } from "../../types"
import styles from "./index.module.scss"
import { formatThousand } from "@/utils/tool"
import clsx from "clsx"
import { memo } from "react"

type StatusRowProps = {
  /** 清單上的一筆 */
  row: DailySpecRow
}

/** 今日逐筆清單的一列：第幾筆 → 獎勵 → 狀態 */
const StatusRow = memo(({ row }: StatusRowProps) => (
  <div className={clsx(styles.statusRow, styles[`statusRow--${row.status}`])}>
    {row.status === "next" && (
      <svg className="statusRow-crown" viewBox="0 0 16 12">
        <path d="M1 11h14l1-8-4 3-4-6-4 6-4-3z" />
      </svg>
    )}
    <span>{row.ordinal}</span>
    <span>
      +{row.percent}% · ₱{formatThousand(row.maxBonus, 0)}
    </span>
    <span className="statusRow-status">
      {row.status === "success" ? (
        <>
          <i className="statusRow-check" />₱{formatThousand(row.bonus, 0)}
        </>
      ) : (
        DAILY_SPEC_STATUS_LABEL[row.status]
      )}
    </span>
  </div>
))

export default StatusRow
