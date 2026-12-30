import type {
  PortalCell,
  PortalFilter,
  PortalPageShot,
} from "../../../../shotTypes"
import Icon from "../Icon"
import Word from "../Word"
import Table from "./components/Table"
import styles from "./index.module.scss"
import clsx from "clsx"
import { memo } from "react"

type FilterProps = {
  filter: PortalFilter
}

/** 篩選列的一項 */
const Filter = memo(({ filter }: FilterProps) => {
  if (filter.type === "date") {
    const [start, end] = filter.days ?? ["2026-12-01", "2026-12-30"]
    return (
      <span className="pageShot-date">
        {filter.name && (
          <b>
            <Word cell={filter.name} />
          </b>
        )}
        <i>{start}</i>
        {end && (
          <>
            —<i>{end}</i>
          </>
        )}
      </span>
    )
  }

  if (filter.type === "box")
    return (
      <span className="pageShot-box">
        <Word cell={filter.hint} />
      </span>
    )

  if (filter.type === "check")
    return (
      <span className="pageShot-check">
        <Word cell={filter.name} />
      </span>
    )

  if (filter.type === "button" || filter.type === "chip")
    return (
      <span
        className={clsx(
          `pageShot-${filter.type}`,
          filter.type === "chip" && filter.isOn && "pageShot-chip--on",
        )}
      >
        <Word cell={filter.name} />
      </span>
    )

  return (
    <span className="pageShot-filter">
      <Icon
        name={filter.type === "select" ? "info" : "pen"}
        className="pageShot-filterIcon"
      />
      <b>
        <Word cell={filter.name} />
      </b>
      <span className="pageShot-hint">
        <Word cell={filter.hint} />
      </span>
      {filter.type === "select" && <Icon name="down" />}
    </span>
  )
})

type PageShotProps = {
  shot: PortalPageShot
  /** 頁面最上面那一條 */
  crumb?: PortalCell
}

/** 電腦版的一頁：麵包屑 → 篩選 → 頁籤 → 統計 → 表格 → 分頁 */
const PageShot = memo(({ shot, crumb }: PageShotProps) => (
  <div className={styles.pageShot}>
    {/* 麵包屑 & 篩選 */}
    <div className="pageShot-top">
      {crumb !== undefined && (
        <div className="pageShot-crumb">
          <Word cell={crumb} />
        </div>
      )}
      {shot.filters && (
        <div className="pageShot-filters">
          {shot.filters.map((filter, i) => (
            <Filter key={i} filter={filter} />
          ))}
        </div>
      )}
    </div>

    {/* 頁籤 */}
    {shot.tabs && (
      <div className="pageShot-tabs">
        {shot.tabs.names.map((name, i) => (
          <span
            key={i}
            className={clsx(
              "pageShot-tab",
              i === shot.tabs?.active && "pageShot-tab--active",
            )}
          >
            <Word cell={name} />
          </span>
        ))}
      </div>
    )}

    {shot.columns && (
      <div className="pageShot-main">
        {/* 統計 */}
        {shot.stats && (
          <div className="pageShot-stats">
            {shot.stats.map((stat, i) => (
              <span key={i}>
                <Word cell={stat.name} isBare />：<em>{stat.value}</em>
                {stat.button !== undefined && (
                  <span className="pageShot-button">
                    <Word cell={stat.button} />
                  </span>
                )}
              </span>
            ))}
          </div>
        )}
        <Table columns={shot.columns} />
        {/* 分頁 */}
        <div className="pageShot-pager">
          Total 2 <i>‹</i>
          <b>1</b>
          <i>›</i>
        </div>
      </div>
    )}
  </div>
))

export default PageShot
