import type { WeeklyCardDepositOverlay } from "../../../../types"
import {
  SPEC_SCREEN_DIALOG_POP,
  SPEC_SCREEN_FADE,
  SPEC_SCREEN_SHEET_RISE,
} from "@/components/SpecPage/animations"
import { formatThousand } from "@/utils/tool"
import clsx from "clsx"
import { AnimatePresence, motion } from "framer-motion"
import { memo } from "react"

type OverlayProps = {
  /** 蓋在存款頁上的彈窗，沒有就不顯示 */
  overlay: WeeklyCardDepositOverlay | null
  /** 送出後提示裡的金額 */
  submitted: number
}

/** 蓋在存款頁上的彈窗：有彈窗才顯示 */
const Overlay = memo(({ overlay, submitted }: OverlayProps) => {
  /** 送出後的提示 */
  const isConfirm = overlay === "confirmHome" || overlay === "confirmWeekly"

  return (
    <AnimatePresence initial={false}>
      {overlay && (
        <motion.div
          key={overlay === "maya" ? "bottom" : "center"}
          className={clsx(
            "specScreen-mask",
            overlay === "maya" && "specScreen-mask--bottom",
          )}
          {...SPEC_SCREEN_FADE}
        >
          <AnimatePresence mode="wait">
            {/* 送出後的提示 */}
            {isConfirm && (
              <motion.div
                key="confirm"
                className="specScreen-confirm"
                {...SPEC_SCREEN_DIALOG_POP}
              >
                <i className="specScreen-confirmClose" />
                <div className="specScreen-confirmTitle">
                  Payment Information
                </div>
                <div className="specScreen-confirmRow">
                  <span>Payment Method</span>
                  <span>Online Payment</span>
                </div>
                <div className="specScreen-confirmRow">
                  <span>Payment Amount</span>
                  <span>₱{formatThousand(submitted, 0)}</span>
                </div>
                <div className="specScreen-confirmTips">
                  <p>
                    1. After a successful payment, the deposit will be credited
                    automatically, and a notification will appear.
                  </p>
                  <p>
                    2. If there is no response for a long time, please contact
                    customer service.
                  </p>
                </div>
                <div className="specScreen-confirmBtn">
                  {overlay === "confirmHome"
                    ? "Play Now"
                    : "Back To Weekly Card"}
                </div>
              </motion.div>
            )}

            {/* 首存挽留 */}
            {overlay === "firstDeposit" && (
              <motion.div
                key="firstDeposit"
                className="specScreen-cancel"
                {...SPEC_SCREEN_DIALOG_POP}
              >
                <i className="specScreen-cancelFace" />
                <div className="specScreen-cancelTitle">Hold Up There!</div>
                <div className="specScreen-cancelText">
                  Complete your first deposit to get rewards
                </div>
                <div className="specScreen-cancelReward">
                  <i className="specScreen-coin" />
                  100
                </div>
                <div className="specScreen-cancelBtns">
                  <div className="specScreen-cancelBtn">Cancel</div>
                  <div className="specScreen-cancelBtn specScreen-cancelBtn--main">
                    Continue
                  </div>
                </div>
              </motion.div>
            )}

            {/* 周卡推廣 */}
            {overlay === "weeklyPromo" && (
              <motion.div
                key="weeklyPromo"
                className="specScreen-promo"
                {...SPEC_SCREEN_DIALOG_POP}
              >
                <i className="specScreen-promoClose" />
                <div className="specScreen-promoTitle">WEEKLY BONUS CARD</div>
                <div className="specScreen-promoSub">
                  Purchase now to unlock exclusive rewards
                </div>
                <div className="specScreen-promoPeriod">
                  2026/12/01 - 2026/12/31
                </div>
                <div className="specScreen-promoCards">
                  {(["normal", "super"] as const).map((card) => (
                    <div
                      key={card}
                      className={`specScreen-promoCard specScreen-promoCard--${card}`}
                    >
                      <div className="specScreen-promoCardName">
                        {card === "normal" ? "Card A" : "Card B"}
                      </div>
                      <div className="specScreen-promoCardPrice">
                        ₱{card === "normal" ? "500" : "1,000"}
                      </div>
                      <div className="specScreen-promoTable">
                        <div className="specScreen-promoTableHead">
                          <span>Prize</span>
                          <span>Rewards</span>
                        </div>
                        <div className="specScreen-promoTableRow">
                          <span>
                            <i className="specScreen-promoIcon specScreen-promoIcon--cash" />
                          </span>
                          <span>{card === "normal" ? "₱700" : "₱1,400"}</span>
                        </div>
                        <div className="specScreen-promoTableRow">
                          <span>
                            <i className="specScreen-promoIcon specScreen-promoIcon--point" />
                          </span>
                          <span>{card === "normal" ? "350" : "700"}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <i className="specScreen-promoDecor" />
                <div className="specScreen-promoBtns">
                  <i className="specScreen-promoBtn specScreen-promoBtn--leave" />
                  <i className="specScreen-promoBtn specScreen-promoBtn--view" />
                </div>
                <div className="specScreen-promoDont">
                  <i className="specScreen-promoCheckbox" />
                  don&apos;t show again today
                </div>
              </motion.div>
            )}

            {/* Maya 專用的存款彈窗 */}
            {overlay === "maya" && (
              <motion.div
                key="maya"
                className="specScreen-maya"
                {...SPEC_SCREEN_SHEET_RISE}
              >
                <div className="specScreen-mayaHead">Deposit</div>
                <div className="specScreen-quicks">
                  {[200, 500, 1000].map((quick) => (
                    <div key={quick} className="specScreen-quick">
                      {formatThousand(quick, 0)}
                    </div>
                  ))}
                </div>
                <div className="specScreen-mayaInput">
                  Enter Amount: ₱ 100~50000
                </div>
                <div className="specScreen-submit specScreen-submit--disabled">
                  Confirm
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  )
})

Overlay.displayName = "Overlay"

export default Overlay
