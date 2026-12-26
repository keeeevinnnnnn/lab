import {
  WEEKLY_PASS_ADMIN_WIDTH,
  WEEKLY_PASS_BAR_TITLE,
  WEEKLY_PASS_PARTS,
  getWeeklyPassToast,
} from "../../constants"
import type { WeeklyPassState } from "../../types"
import Admin from "../Admin"
import BuyPage from "./components/BuyPage"
import Callouts from "./components/Callouts"
import { DailyDialog, LeaveDialog, RulesDialog } from "./components/Dialogs"
import HomePage from "./components/HomePage"
import { PrizeIcon } from "./components/Parts"
import PassPage from "./components/PassPage"
import PayPage from "./components/PayPage"
import styles from "./index.module.scss"
import {
  SPEC_SCREEN_CAPTION_SWAP,
  SPEC_SCREEN_DIALOG_POP,
  SPEC_SCREEN_FADE,
  SPEC_SCREEN_SHEET_RISE,
} from "@/components/SpecPage/animations"
import Fit from "@/components/SpecPage/components/Fit"
import Fold from "@/components/SpecPage/components/Fold"
import Tap from "@/components/SpecPage/components/Tap"
import { AnimatePresence, motion } from "framer-motion"
import { memo, useLayoutEffect, useRef } from "react"

type ScreenProps = {
  /** 示意畫面的狀態 */
  state: WeeklyPassState
}

/** 示意畫面：手機上的周卡各頁與彈窗，或管理後台 */
const Screen = memo(({ state }: ScreenProps) => {
  const { page, dialog, toast, taps } = state
  /** 手機裡會捲動的內容區 */
  const bodyRef = useRef<HTMLDivElement>(null)

  /** 頂部彈窗的圖示與說明 */
  const toastView = toast ? getWeeklyPassToast(state) : null
  /** 充值頁點開了券的列表 */
  const isCouponSheet = state.coupon === "more"
  /** 這一頁由上到下的區塊，有的話在手機框外標出來，捲到哪一塊也由標註負責 */
  const parts = WEEKLY_PASS_PARTS[page]

  // 換頁 → 回到最上面
  useLayoutEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0
  }, [page])

  return (
    <div className={styles.wpScreen}>
      {/* 這個畫面在示意什麼 */}
      <div className="wpScreen-captionBox">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={state.caption}
            className="wpScreen-caption"
            {...SPEC_SCREEN_CAPTION_SWAP}
          >
            {state.caption}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* 管理後台 */}
      {page === "admin" && state.admin && (
        <Fit width={WEEKLY_PASS_ADMIN_WIDTH}>
          <Admin admin={state.admin} focus={state.adminFocus} />
        </Fit>
      )}

      {/* 框外標註 → 手機 */}
      {page !== "admin" && (
        <div className="wpScreen-stage">
          {parts && (
            <Callouts
              key={page}
              bodyRef={bodyRef}
              parts={parts}
              focus={state.focus}
            />
          )}

          <div className="wpScreen-phone">
            {/* 頂欄 */}
            <div className="wpScreen-top">
              <Tap className="wpScreen-back" to={taps?.["返回"]} label="返回">
                ‹
              </Tap>
              {WEEKLY_PASS_BAR_TITLE[page]}
              {page === "pay" && (
                <span className="wpScreen-topSide">Record</span>
              )}
            </div>

            <div ref={bodyRef} className="wpScreen-body">
              {page === "buy" && <BuyPage state={state} />}
              {page === "pay" && <PayPage state={state} />}
              {page === "pass" && state.card && (
                <PassPage card={state.card} focus={state.focus} taps={taps} />
              )}
              {(page === "home" || page === "msg") && (
                <HomePage state={state} />
              )}
            </div>

            {/* 換了一頁 → 上一頁的彈窗直接拿掉 */}
            <AnimatePresence key={page}>
              {/* 首頁最上方的任務獎勵頂部彈窗 */}
              {toastView && (
                <motion.div
                  key="toast"
                  className="wpScreen-toast"
                  {...SPEC_SCREEN_FADE}
                >
                  <PrizeIcon prize={toastView.prize} />
                  <div className="wpScreen-toastBody">
                    <b>Weekly Card Task Completed!</b>
                    <span>{toastView.text}</span>
                  </div>
                  <i className="wpScreen-toastClose">✕</i>
                </motion.div>
              )}

              {/* 遮罩 */}
              {(dialog || isCouponSheet) && (
                <motion.div
                  key="mask"
                  className="wpScreen-mask"
                  {...SPEC_SCREEN_FADE}
                />
              )}

              {/* 置中的彈窗 */}
              {dialog && (
                <div key={dialog} className="wpScreen-dialogBox">
                  <motion.div
                    className="wpScreen-dialogPop"
                    {...SPEC_SCREEN_DIALOG_POP}
                  >
                    {dialog === "daily" && <DailyDialog state={state} />}
                    {dialog === "leave" && <LeaveDialog state={state} />}
                    {dialog === "rules" && <RulesDialog state={state} />}
                  </motion.div>
                </div>
              )}

              {/* 貼底的券列表：周卡券排第一張 */}
              {isCouponSheet && (
                <motion.div
                  key="sheet"
                  className="wpScreen-sheet"
                  {...SPEC_SCREEN_SHEET_RISE}
                >
                  <div className="wpScreen-sheetTitle">Promotions</div>
                  <Tap
                    className="wpScreen-ticket wpScreen-ticket--gold"
                    to={taps?.["Weekly Pass"]}
                    label="Weekly Pass"
                  >
                    <span className="wpScreen-ticketLeft">
                      <b>7 Days</b>
                      Weekly Pass
                    </span>
                    <span className="wpScreen-ticketRight">
                      <b>Deposit ₱500</b>
                      <span>7 days of daily rewards</span>
                      <span>Grand prizes on Day 7</span>
                    </span>
                  </Tap>
                  <Tap
                    className="wpScreen-ticket"
                    to={taps?.["14% Bonus"]}
                    label="14% Bonus"
                  >
                    <span className="wpScreen-ticketLeft">
                      <b>14%</b>
                      Bonus
                    </span>
                    <span className="wpScreen-ticketRight">
                      <b>Deposit ≥ ₱100</b>
                      <span>Max bonus ₱500</span>
                      <span>Valid until 01/31/2027</span>
                    </span>
                  </Tap>
                  <div className="wpScreen-ticket">
                    <span className="wpScreen-ticketLeft">
                      <b>5%</b>
                      Bonus
                    </span>
                    <span className="wpScreen-ticketRight">
                      <b>Deposit ≥ ₱50</b>
                      <span>Max bonus ₱200</span>
                      <span>Valid until 01/15/2027</span>
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* 這張畫面之後會怎樣：視窗不夠高時貼在底部 */}
      <div className="wpScreen-noteDock">
        <AnimatePresence initial={false}>
          {state.note && (
            <Fold key="note">
              <p className="wpScreen-note">
                <strong>接下來</strong>
                {state.note}
              </p>
            </Fold>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
})

Screen.displayName = "Screen"

export default Screen
