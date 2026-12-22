import { useReport } from "../../context"
import { Chips, Tier } from "../Blocks"
import clsx from "clsx"
import { memo, useEffect, useMemo, useState, type ChangeEvent } from "react"
import { useSearchParams } from "react-router-dom"

/** 網址的主機名稱，去掉開頭的 www */
const getHost = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return ""
  }
}

type SourceListProps = {
  /** 出處的分組：編號開頭的字母、組名 */
  groups: [string, string][]
  /** 分級代號的順序 */
  tierOrder: string[]
}

/** 全部出處：搜尋與分級篩選 → 按主題分組列出，網址帶 s 的那一條會標亮 */
const SourceList = memo(({ groups, tierOrder }: SourceListProps) => {
  /** 換成目前顯示的文字 & 全部出處 & 分級名稱 */
  const { t, sources, tiers } = useReport()
  /** 網址上要標亮的那一條 */
  const [searchParams] = useSearchParams()
  const hitId = searchParams.get("s")
  /** 搜尋的字 */
  const [query, setQuery] = useState("")
  /** 只看哪一級，all 是全部 */
  const [tier, setTier] = useState("all")
  /** 篩選條件是對著哪一條標亮設的，標亮換了就作廢 */
  const [filterFor, setFilterFor] = useState(hitId)

  /** 全部出處，照編號的順序 */
  const all = useMemo(() => [...sources.values()], [sources])
  /** 標亮換了一條 → 篩選條件清掉，那一條才一定看得到 */
  const isStale = filterFor !== hitId
  const keyword = isStale ? "" : query.trim().toLowerCase()
  const activeTier = isStale ? "all" : tier
  /** 篩選後留下的出處 */
  const shown = useMemo(
    () =>
      all.filter(
        (source) =>
          (activeTier === "all" || source.tier === activeTier) &&
          (!keyword ||
            `${source.id} ${source.pub} ${source.title} ${source.date}`
              .toLowerCase()
              .includes(keyword)),
      ),
    [all, activeTier, keyword],
  )

  // 網址指到某一條 → 捲到畫面中間
  useEffect(() => {
    if (!hitId) return
    document
      .getElementById(`report-src-${hitId}`)
      ?.scrollIntoView({ block: "center" })
  }, [hitId])

  /** 打字搜尋 */
  const handleQuery = (event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value)
    if (isStale) setTier("all")
    setFilterFor(hitId)
  }

  /** 點分級 → 只看那一級 */
  const handleTier = (value: string) => {
    setTier(value)
    if (isStale) setQuery("")
    setFilterFor(hitId)
  }

  return (
    <>
      {/* 搜尋 & 分級篩選 */}
      <div className="report-sourceBar">
        <input
          className="report-sourceSearch"
          type="search"
          value={isStale ? "" : query}
          placeholder={t("搜索发布方、标题或编号")}
          aria-label={t("搜索出处")}
          onChange={handleQuery}
        />
        <Chips
          label="按分级筛选"
          value={activeTier}
          onChange={handleTier}
          items={[
            { value: "all", label: "全部", count: all.length },
            ...tierOrder.map((code) => ({
              value: code,
              label: "",
              tier: code,
              count: all.filter((source) => source.tier === code).length,
            })),
          ]}
        />
      </div>
      {(keyword || activeTier !== "all") && (
        <p className="report-sourceCount" aria-live="polite">
          {t(`显示 ${shown.length} 条`)}
        </p>
      )}

      {groups.map(([letter, name]) => {
        const rows = shown.filter((source) => source.id.startsWith(letter))
        if (!rows.length) return null

        return (
          <div key={letter} className="report-sourceGroup">
            <div className="report-sourceGroupName">
              {t(name)}
              <small>{t(`${rows.length} 条`)}</small>
            </div>
            <div className="report-sourceBox">
              {rows.map((source) => {
                const host = getHost(source.url)
                return (
                  <div
                    key={source.id}
                    id={`report-src-${source.id}`}
                    className={clsx(
                      "report-source",
                      source.id === hitId && "report-source--hit",
                    )}
                  >
                    <span className="report-sourceId">{source.id}</span>
                    <Tier code={source.tier} />
                    <span>
                      {t(`${source.pub}：${source.title}`)}
                      <br />
                      <span className="report-sourceMeta">
                        {t(source.date)}
                        {host && `，${host}`}
                      </span>
                    </span>
                    {source.url ? (
                      <a
                        className="report-link"
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {t("查看原文")}
                      </a>
                    ) : (
                      <span className="report-sourceMeta">
                        {t("项目内文档")}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </>
  )
})

export default SourceList
