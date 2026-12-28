import {
  formatGameRate,
  type Game,
  GAME_BASE,
  GAME_CARD_TAP,
  GAME_CELL_COUNT,
  GAME_LISTS,
  GAME_MINI_CELL_COUNT,
  GAME_TABS,
  type GameTab,
  getGameRateRows,
} from "../../constants"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import { usePcDragScroll } from "@/hooks/usePcDragScroll"
import { scrollChildToCenter } from "@/utils/scrollChildToCenter"
import { formatThousand } from "@/utils/tool"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { range } from "lodash"
import { type CSSProperties, forwardRef, memo } from "react"

type PlateIconProps = {
  /** 哪一類 */
  tab: GameTab
}

/** 底板中間的分類圖示 */
const PlateIcon = memo(({ tab }: PlateIconProps) => (
  <i
    data-icon={tab}
    className="gamePhone-plateIcon"
    style={{
      backgroundImage: `url(${GAME_TABS.find((item) => item.value === tab)?.activeIconImg})`,
    }}
  />
))

type AmountProps = {
  /** 金額 */
  amount: number
}

/** 硬幣 & 金額 */
const Amount = memo(({ amount }: AmountProps) => (
  <>
    <i className="gamePhone-coin" />
    <span className="gamePhone-amountValue">{formatThousand(amount)}</span>
  </>
))

type GameCardProps = {
  /** 哪一款 */
  game: Game
}

/** 一款遊戲：封面 & 左上角的比例徽章 → 返水金額 */
const GameCard = memo(({ game }: GameCardProps) => (
  <span className="gamePhone-card">
    <span className="gamePhone-side">
      <span className="gamePhone-window">
        <i
          className="gamePhone-cover"
          style={{ backgroundImage: `url(${game.cover})` }}
        />
      </span>
      <span className="gamePhone-badge">
        <span className="gamePhone-rate">{formatGameRate(game.rate)}</span>
        <span className="gamePhone-percent">%</span>
      </span>
    </span>
    <span className="gamePhone-pill">
      <Amount amount={game.amount} />
    </span>
  </span>
))

type TimedGameCardProps = GameCardProps & {
  /** 屬於哪一類 */
  tab: GameTab
  /** 同一格的上一款 */
  before?: Game
}

/** 對照頁的一款遊戲：封面底下多一塊底板，比例與金額都是一疊字，看哪一列由動畫決定 */
const TimedGameCard = memo(({ game, tab, before }: TimedGameCardProps) => (
  <span className="gamePhone-card">
    <span className="gamePhone-side">
      <span className="gamePhone-window">
        <span className="gamePhone-plate">
          <PlateIcon tab={tab} />
        </span>
        <i
          className="gamePhone-cover"
          style={{ backgroundImage: `url(${game.cover})` }}
        />
      </span>
      <span className="gamePhone-badge">
        <span className="gamePhone-rate gamePhone-rate--rolling">
          <span className="gamePhone-rates">
            {getGameRateRows(game.rate, before?.rate).map((text, index) => (
              <span key={index} className="gamePhone-rateRow">
                {text}
              </span>
            ))}
          </span>
        </span>
        <span className="gamePhone-percent">%</span>
      </span>
    </span>
    <span className="gamePhone-pill">
      {/* 由上到下：上一款的金額 → 空的 → 自己的 */}
      <span className="gamePhone-amounts">
        <span className="gamePhone-amountRow">
          {before && <Amount amount={before.amount} />}
        </span>
        <span className="gamePhone-amountRow" />
        <span className="gamePhone-amountRow">
          <Amount amount={game.amount} />
        </span>
      </span>
    </span>
  </span>
))

type GamePhoneProps = {
  /** 選中的分類 */
  tab: GameTab
  /** 畫面上有哪幾類的遊戲，換分類時上一類還在，排在前面 */
  lists: GameTab[]
  /** 有沒有分類頁籤 */
  hasTabs?: boolean
  /** 對照頁：全部照時間走，平常的樣子由動畫決定 */
  isTimed?: boolean
  /** 對照頁的小格：只露出前兩排 */
  isMini?: boolean
  /** 點某個分類，沒給就不能點 */
  onTabChange?: (tab: GameTab) => void
}

/** 手機畫面：最低比例 & 今天的金額 → 分類頁籤 → 多久更新一次 → 遊戲列表 */
const GamePhone = memo(
  forwardRef<HTMLDivElement, GamePhoneProps>(
    ({ tab, lists, hasTabs, isTimed, isMini, onTabChange }, ref) => {
      /** 頁籤列用滑鼠拖著捲 */
      const dragScroll = usePcDragScroll<HTMLDivElement>()

      /** 對照頁不能捲，只放露得出來的幾格 */
      const cellCount = isMini ? GAME_MINI_CELL_COUNT : GAME_CELL_COUNT
      /** 選中底停在第幾個頁籤 */
      const cssVars = {
        "--tab-index": GAME_TABS.findIndex((item) => item.value === tab),
      } as CSSProperties

      /** 點分類 → 把那一顆捲到正中間，第一個子元素是選中底 */
      const handleTabClick = useMemoizedFn((value: GameTab, index: number) => {
        if (dragScroll.ref.current)
          scrollChildToCenter(dragScroll.ref.current, index + 1)
        onTabChange?.(value)
      })

      return (
        <div
          ref={ref}
          data-morph="card"
          className={clsx(
            styles.gamePhone,
            isTimed && styles["gamePhone--timed"],
            isMini && styles["gamePhone--mini"],
          )}
          style={cssVars}
        >
          <div className="gamePhone-view">
            <div className="gamePhone-panel">
              {!isMini && (
                <>
                  {/* 所有遊戲最少返多少 & 今天可以拿到多少 */}
                  <div className="gamePhone-base">
                    <span className="gamePhone-baseLeft">
                      <i className="gamePhone-gamepad" />
                      <span className="gamePhone-baseInfo">
                        <span className="gamePhone-baseRate">
                          Base {formatGameRate(GAME_BASE.rate)} %
                        </span>
                        <span className="gamePhone-baseLabel">All Games</span>
                      </span>
                    </span>
                    <i className="gamePhone-line" />
                    <span className="gamePhone-baseRight">
                      <i className="gamePhone-baseCoin" />
                      <span className="gamePhone-baseAmount">
                        {formatThousand(GAME_BASE.amount)}
                      </span>
                    </span>
                  </div>
                  {/* 分類頁籤：選中底 → 每一類 */}
                  {hasTabs && (
                    <div className="gamePhone-tabs" {...dragScroll}>
                      <i className="gamePhone-marker" />
                      {GAME_TABS.map((item, index) => (
                        <span key={item.value} data-tab={item.value}>
                          <MotionButton
                            className={clsx(
                              "gamePhone-tab",
                              item.value === tab && "gamePhone-tab--active",
                            )}
                            disabled={!onTabChange}
                            onClick={() => handleTabClick(item.value, index)}
                          >
                            <span className="gamePhone-tabFace">
                              <i
                                className="gamePhone-tabIcon"
                                style={{
                                  backgroundImage: `url(${item.iconImg})`,
                                }}
                              />
                              {item.label}
                            </span>
                            <span className="gamePhone-tabFace gamePhone-tabFace--on">
                              <i
                                className="gamePhone-tabIcon"
                                style={{
                                  backgroundImage: `url(${item.activeIconImg})`,
                                }}
                              />
                              {item.label}
                            </span>
                          </MotionButton>
                        </span>
                      ))}
                    </div>
                  )}
                  {/* 每 10 分鐘更新一次 */}
                  <span className="gamePhone-tip">
                    *Data Is Updated Every 10 Minutes.
                  </span>
                </>
              )}
              {/* 遊戲列表：每一類一個網格，疊在同一個位置 */}
              <div className="gamePhone-list">
                <div className="gamePhone-stack">
                  {/* 還沒拿到遊戲時的底板：凹槽 → 底板 & 圖示 → 空的膠囊 */}
                  {isTimed && (
                    <div className="gamePhone-grid gamePhone-grid--bones">
                      {range(cellCount).map((index) => (
                        <span
                          key={index}
                          data-bone={index}
                          className="gamePhone-cell gamePhone-bone"
                        >
                          <span className="gamePhone-side">
                            <i className="gamePhone-well" />
                            <span className="gamePhone-plate">
                              {lists.map((item) => (
                                <PlateIcon key={item} tab={item} />
                              ))}
                            </span>
                          </span>
                          <i className="gamePhone-bonePill" />
                        </span>
                      ))}
                    </div>
                  )}
                  {lists.map((item, order) => (
                    <div
                      key={item}
                      data-grid={item}
                      className={clsx(
                        "gamePhone-grid",
                        item === tab && "gamePhone-grid--on",
                      )}
                    >
                      {GAME_LISTS[item]
                        .slice(0, isTimed ? cellCount : undefined)
                        .map((game, index) => (
                          <span
                            key={index}
                            data-cell={index}
                            className="gamePhone-cell"
                            style={
                              isTimed
                                ? { zIndex: cellCount - index }
                                : undefined
                            }
                          >
                            {isTimed ? (
                              <TimedGameCard
                                game={game}
                                tab={item}
                                before={
                                  order
                                    ? GAME_LISTS[lists[order - 1]][index]
                                    : undefined
                                }
                              />
                            ) : (
                              <MotionButton
                                className="gamePhone-press"
                                whileTap={GAME_CARD_TAP}
                              >
                                <GameCard game={game} />
                              </MotionButton>
                            )}
                          </span>
                        ))}
                    </div>
                  ))}
                </div>
                {/* 這一類沒有遊戲 */}
                <i
                  className={clsx(
                    "gamePhone-empty",
                    !GAME_LISTS[tab].length && "gamePhone-empty--on",
                  )}
                />
              </div>
            </div>
          </div>
        </div>
      )
    },
  ),
)

export default GamePhone
