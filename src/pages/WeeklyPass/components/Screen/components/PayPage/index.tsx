import {
  WEEKLY_PASS_DEPOSIT,
  WEEKLY_PASS_PAY_METHODS,
  WEEKLY_PASS_PAY_TABS,
  WEEKLY_PASS_QUICK_AMOUNTS,
  formatWeeklyPassPeso,
} from "../../../../constants"
import type { WeeklyPassState } from "../../../../types"
import { SPEC_SCREEN_FADE } from "@/components/SpecPage/animations"
import Fold from "@/components/SpecPage/components/Fold"
import Tap from "@/components/SpecPage/components/Tap"
import clsx from "clsx"
import { AnimatePresence, motion } from "framer-motion"

type PayPageProps = {
  /** 示意畫面的狀態 */
  state: WeeklyPassState
}

/** 充值頁：餘額 → 充值渠道 → 優惠券 → 金額 → Submit */
const PayPage = ({ state }: PayPageProps) => {
  /** 優惠券區塊的狀態 */
  const coupon = state.coupon ?? "hidden"
  /** 這筆充值拿周卡 → 金額固定、其他優惠都不顯示 */
  const isPassMode = coupon !== "other" && coupon !== "none"
  /** 顯示中的是周卡券 */
  const isPassCoupon = coupon !== "other"

  return (
    <div className="wpScreen-pay">
      {/* 餘額 */}
      <div className="wpScreen-payBalance">
        <span>Balance</span>
        <b>₱1,250.00</b>
      </div>

      {/* 充值渠道 */}
      <div className="wpScreen-paySection">
        <div className="wpScreen-payTitle">Payment Methods</div>
        <div className="wpScreen-payTabs">
          {WEEKLY_PASS_PAY_TABS.map((tab, index) => (
            <span
              key={tab}
              className={clsx(
                "wpScreen-payTab",
                index === 0 && "wpScreen-payTab--active",
              )}
            >
              {tab}
            </span>
          ))}
        </div>
        <div className="wpScreen-payMethods">
          {WEEKLY_PASS_PAY_METHODS.map((method, index) => (
            <span
              key={method}
              className={clsx(
                "wpScreen-payMethod",
                index === 0 && "wpScreen-payMethod--active",
              )}
            >
              {method}
              <AnimatePresence initial={false}>
                {!isPassMode && index === 0 && (
                  <motion.em
                    key="badge"
                    className="wpScreen-payBadge"
                    {...SPEC_SCREEN_FADE}
                  >
                    1% Bonus
                  </motion.em>
                )}
              </AnimatePresence>
            </span>
          ))}
        </div>
        <div className="wpScreen-payField">
          <span>Account</span>
          <i>09•• ••• ••88</i>
        </div>
      </div>

      {/* 優惠券：只有優惠券方案會顯示 */}
      <AnimatePresence initial={false}>
        {coupon !== "hidden" && (
          <Fold key="coupon">
            <div className="wpScreen-paySection">
              <div className="wpScreen-payTitle">
                Promotions
                <Tap
                  className="wpScreen-payMore"
                  to={state.taps?.More}
                  label="More"
                >
                  More ›
                </Tap>
              </div>
              {isPassCoupon && (
                <div className="wpScreen-payHint">
                  {coupon !== "none"
                    ? `Deposit ${formatWeeklyPassPeso(WEEKLY_PASS_DEPOSIT)} to get the Weekly Bonus Pass`
                    : "Tick to get the Weekly Bonus Pass"}
                </div>
              )}
              <div className="wpScreen-coupon">
                <Tap
                  className={clsx(
                    "wpScreen-check",
                    coupon !== "none" && "wpScreen-check--on",
                  )}
                  to={state.taps?.["勾選框"]}
                  label="勾選框"
                >
                  ✓
                </Tap>
                {isPassCoupon ? (
                  <div className="wpScreen-ticket wpScreen-ticket--gold">
                    <div className="wpScreen-ticketLeft">
                      <b>7 Days</b>
                      Weekly Pass
                    </div>
                    <div className="wpScreen-ticketRight">
                      <b>Deposit {formatWeeklyPassPeso(WEEKLY_PASS_DEPOSIT)}</b>
                      <em>TOU</em>
                      <span>7 days of daily rewards</span>
                      <span>Grand prizes on Day 7</span>
                    </div>
                  </div>
                ) : (
                  <div className="wpScreen-ticket">
                    <div className="wpScreen-ticketLeft">
                      <b>14%</b>
                      Bonus
                    </div>
                    <div className="wpScreen-ticketRight">
                      <b>Deposit ≥ ₱100</b>
                      <em>TOU</em>
                      <span>Max bonus ₱500</span>
                      <span>Valid until 01/31/2027</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Fold>
        )}
      </AnimatePresence>

      {/* 金額 */}
      <div className="wpScreen-paySection">
        <div className="wpScreen-payTitle">Payment Amount</div>
        <AnimatePresence initial={false}>
          {!isPassMode && (
            <Fold key="quick">
              <div className="wpScreen-payQuick">
                {WEEKLY_PASS_QUICK_AMOUNTS.map((amount) => (
                  <span key={amount}>{amount}</span>
                ))}
              </div>
            </Fold>
          )}
        </AnimatePresence>
        <div
          className={clsx(
            "wpScreen-payAmount",
            isPassMode && "wpScreen-payAmount--fixed",
          )}
        >
          {formatWeeklyPassPeso(WEEKLY_PASS_DEPOSIT)}
          {isPassMode && <small>🔒</small>}
        </div>
      </div>

      <Tap
        className="wpScreen-btn wpScreen-btn--wide"
        to={state.taps?.Submit}
        label="Submit"
      >
        Submit
      </Tap>
    </div>
  )
}

export default PayPage
