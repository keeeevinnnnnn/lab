import {
  getWeeklyCardDepositView,
  WEEKLY_CARD_DEPOSIT_COUPON_RATE,
  WEEKLY_CARD_DEPOSIT_PRICE,
} from "../../constants"
import type { WeeklyCardDepositState } from "../../types"
import Overlay from "./components/Overlay"
import styles from "./index.module.scss"
import {
  SPEC_SCREEN_CAPTION_SWAP,
  SPEC_SCREEN_FADE,
  SPEC_SCREEN_ITEM_MOVE,
} from "@/components/SpecPage/animations"
import Fold from "@/components/SpecPage/components/Fold"
import { formatThousand } from "@/utils/tool"
import clsx from "clsx"
import { AnimatePresence, motion } from "framer-motion"
import { memo, useMemo } from "react"

type ScreenProps = {
  /** 示意畫面的狀態 */
  state: WeeklyCardDepositState
}

/** 示意畫面：存款頁，與蓋在上面的彈窗 */
const Screen = memo(({ state }: ScreenProps) => {
  /** 整個畫面要顯示什麼 */
  const view = useMemo(() => getWeeklyCardDepositView(state), [state])
  const { amount, overlay } = view
  /** 送出後提示裡的金額 */
  const submitted = amount?.value ?? WEEKLY_CARD_DEPOSIT_PRICE
  /** 會員進不了存款頁 */
  const isBlocked = view.note !== null
  /** 存款頁本體要不要畫 */
  const hasPage = !isBlocked
  /** 手機框要不要畫 */
  const hasPhone = hasPage || overlay !== null

  return (
    <div className={styles.specScreen}>
      {/* 這個畫面在示意什麼 */}
      <div className="specScreen-captionBox">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={view.caption}
            className="specScreen-caption"
            {...SPEC_SCREEN_CAPTION_SWAP}
          >
            {view.caption}
          </motion.p>
        </AnimatePresence>
      </div>

      <AnimatePresence initial={false}>
        {/* 會員進不了存款頁時的說明 */}
        {view.note && (
          <Fold key="note">
            <p className="specScreen-empty">{view.note}</p>
          </Fold>
        )}

        {hasPhone && (
          <motion.div
            key="phone"
            className="specScreen-phone"
            {...SPEC_SCREEN_FADE}
          >
            <div className="specScreen-page">
              <AnimatePresence initial={false}>
                {hasPage && (
                  <motion.div key="page" {...SPEC_SCREEN_FADE}>
                    <AnimatePresence initial={false}>
                      {/* 每日存款 banner */}
                      {view.hasDailyBanner && (
                        <Fold key="daily">
                          <div className="specScreen-daily">
                            <div className="specScreen-dailyText">
                              Today&apos;s 1st Deposit +20%
                              <br />
                              (Up To ₱2,000)
                            </div>
                            <div className="specScreen-dailyView">
                              View
                              <i className="specScreen-dailyArrow" />
                            </div>
                          </div>
                        </Fold>
                      )}
                    </AnimatePresence>

                    {/* 充值方式列表 */}
                    <div className="specScreen-block specScreen-block--first">
                      <div className="specScreen-title">Payment Methods</div>
                      <AnimatePresence mode="popLayout" initial={false}>
                        {view.mode === "empty" ? (
                          <Fold key="none">
                            <div className="specScreen-none">
                              {view.empty === "tip" && (
                                <>
                                  <div className="specScreen-noneText">
                                    No payment method is available for ₱
                                    {formatThousand(
                                      WEEKLY_CARD_DEPOSIT_PRICE,
                                      0,
                                    )}{" "}
                                    right now.
                                  </div>
                                  <div className="specScreen-noneBtn">
                                    Back To Weekly Card
                                  </div>
                                </>
                              )}
                            </div>
                          </Fold>
                        ) : (
                          <motion.div
                            key="tiles"
                            className="specScreen-tiles"
                            {...SPEC_SCREEN_FADE}
                          >
                            <AnimatePresence mode="popLayout" initial={false}>
                              {view.tiles.map((tile) => (
                                <motion.div
                                  key={tile.key}
                                  className={clsx(
                                    "specScreen-tile",
                                    tile.isSelected &&
                                      "specScreen-tile--selected",
                                    tile.isDisabled &&
                                      "specScreen-tile--disabled",
                                  )}
                                  {...SPEC_SCREEN_ITEM_MOVE}
                                >
                                  <i className="specScreen-tileIcon" />
                                  <span className="specScreen-tileName">
                                    {tile.name}
                                  </span>
                                  {/* 返利角標 */}
                                  {tile.rebate > 0 && (
                                    <span className="specScreen-rebate">
                                      {tile.rebate}%
                                      <br />
                                      Bonus
                                    </span>
                                  )}
                                </motion.div>
                              ))}
                            </AnimatePresence>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <AnimatePresence initial={false}>
                      {/* 銀行轉帳：銀行清單 */}
                      {view.mode === "bank" && (
                        <Fold key="bank">
                          <div className="specScreen-block">
                            <div className="specScreen-title">Payment Bank</div>
                            <div className="specScreen-banks">
                              <div className="specScreen-bank">
                                <i className="specScreen-tileIcon" />
                                <span className="specScreen-tileName">
                                  Bank A
                                </span>
                              </div>
                              <div className="specScreen-bank">
                                <i className="specScreen-tileIcon" />
                                <span className="specScreen-tileName">
                                  Bank B
                                </span>
                              </div>
                            </div>
                          </div>
                        </Fold>
                      )}

                      {/* 兌換碼 */}
                      {view.mode === "redeem" && (
                        <Fold key="redeem">
                          <div className="specScreen-block">
                            <div className="specScreen-title">Redeem Code</div>
                            <div className="specScreen-redeemInput">
                              Please enter your redeem code
                            </div>
                          </div>
                          <div className="specScreen-submit specScreen-submit--disabled specScreen-submit--alone">
                            Submit
                          </div>
                        </Fold>
                      )}

                      {/* 優惠券 */}
                      {view.hasPromotion && (
                        <Fold key="promotion">
                          <div className="specScreen-block">
                            <div className="specScreen-offerHead">
                              <span className="specScreen-title specScreen-title--inline">
                                Promotions
                              </span>
                              <span className="specScreen-offerHint">
                                Bonus +₱{formatThousand(view.bonus, 0)} added
                              </span>
                              <span className="specScreen-offerMore">
                                More
                                <i className="specScreen-offerArrow" />
                              </span>
                            </div>
                            <div className="specScreen-offerRow">
                              <i className="specScreen-check" />
                              <div className="specScreen-coupon">
                                <div className="specScreen-couponLeft">
                                  <span className="specScreen-couponRate">
                                    {WEEKLY_CARD_DEPOSIT_COUPON_RATE}%
                                  </span>
                                  <span className="specScreen-couponType">
                                    Top-up Coupon
                                  </span>
                                </div>
                                <div className="specScreen-couponRight">
                                  <div className="specScreen-couponName">
                                    Sample Coupon
                                    <em>{WEEKLY_CARD_DEPOSIT_COUPON_RATE}%</em>
                                  </div>
                                  <div className="specScreen-couponText">
                                    Single reward limit ₱500,5x turnover
                                    requirement
                                  </div>
                                  <div className="specScreen-couponDate">
                                    2026/12/31 23:59:59 Expiry
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </Fold>
                      )}

                      {/* 金額欄 */}
                      {view.mode === "form" && amount && (
                        <Fold key="amount">
                          <div className="specScreen-block">
                            <div className="specScreen-title">
                              Payment Amount
                            </div>
                            <div className="specScreen-quicks">
                              {amount.quick.map((quick) => (
                                <div
                                  key={quick.value}
                                  className={clsx(
                                    "specScreen-quick",
                                    quick.isActive &&
                                      "specScreen-quick--active",
                                    amount.isLocked &&
                                      !quick.isActive &&
                                      "specScreen-quick--disabled",
                                  )}
                                >
                                  {formatThousand(quick.value, 0)}
                                </div>
                              ))}
                            </div>
                            <div className="specScreen-amount">
                              <span className="specScreen-amountValue">
                                ₱ {formatThousand(amount.value, 0)}
                              </span>
                              {amount.isLocked ? (
                                <span className="specScreen-amountLock">
                                  Locked
                                </span>
                              ) : (
                                <i className="specScreen-amountClear" />
                              )}
                            </div>
                          </div>
                        </Fold>
                      )}

                      {/* 額外獎勵 → 送出 */}
                      {view.mode === "form" && (
                        <Fold key="footer">
                          <div className="specScreen-footer">
                            {view.extra > 0 &&
                              (view.bonus > 0 && amount ? (
                                <div className="specScreen-extra">
                                  Deposit ₱{formatThousand(amount.value, 0)},
                                  Get&nbsp;
                                  <em>₱{formatThousand(view.extra, 0)}</em>
                                  &nbsp;Bonus
                                </div>
                              ) : (
                                <div className="specScreen-extra">
                                  You Will Receive An Extra&nbsp;
                                  <i className="specScreen-coin" />
                                  <em>{formatThousand(view.extra, 0)}</em>
                                </div>
                              ))}
                            <div className="specScreen-submit">Submit</div>
                          </div>
                        </Fold>
                      )}

                      {/* 廣告輪播 */}
                      {view.hasAds && (
                        <Fold key="ads">
                          <div className="specScreen-ads">
                            <div className="specScreen-adsSlide">
                              <div className="specScreen-adsDots">
                                <i className="specScreen-adsDot specScreen-adsDot--active" />
                                <i className="specScreen-adsDot" />
                                <i className="specScreen-adsDot" />
                              </div>
                            </div>
                          </div>
                        </Fold>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )}
              </AnimatePresence>

              <Overlay overlay={overlay} submitted={submitted} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
})

Screen.displayName = "Screen"

export default Screen
