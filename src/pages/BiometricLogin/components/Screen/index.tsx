import {
  BIOMETRIC_LOGIN_LOG_WIDTH,
  BIOMETRIC_LOGIN_PWD_CELLS,
  getBiometricLoginView,
} from "../../constants"
import type { BiometricLoginKind, BiometricLoginState } from "../../types"
import AdminLog from "./components/AdminLog"
import Body from "./components/Body"
import NewMark from "./components/NewMark"
import styles from "./index.module.scss"
import {
  SPEC_SCREEN_CAPTION_SWAP,
  SPEC_SCREEN_DIALOG_POP,
  SPEC_SCREEN_FADE,
  SPEC_SCREEN_SHEET_RISE,
  SPEC_SCREEN_TEXT_SWAP,
} from "@/components/SpecPage/animations"
import Fit from "@/components/SpecPage/components/Fit"
import Fold from "@/components/SpecPage/components/Fold"
import LayerTag from "@/components/SpecPage/components/LayerTag"
import Tap from "@/components/SpecPage/components/Tap"
import clsx from "clsx"
import { AnimatePresence, motion } from "framer-motion"
import { memo, useMemo, useRef } from "react"

type ScreenProps = {
  /** 示意畫面的狀態 */
  state: BiometricLoginState
  /** 正在看指紋還是面容 */
  kind: BiometricLoginKind
}

/** 示意畫面：手機上的設置頁與登錄頁，或管理後台的設置 */
const Screen = memo(({ state, kind }: ScreenProps) => {
  /** 整個畫面要顯示什麼 */
  const view = useMemo(() => getBiometricLoginView(state, kind), [state, kind])
  const { dialog, sheet } = view
  /** 整個示意畫面，框外的標示相對它定位 */
  const boxRef = useRef<HTMLDivElement>(null)

  return (
    <div ref={boxRef} className={styles.specScreen}>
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
        {/* 畫面上那一層是誰跳的 */}
        {view.by && <LayerTag by={view.by} />}
      </div>

      {/* 管理後台：操作日誌 */}
      {view.page === "log" && (
        <Fit width={BIOMETRIC_LOGIN_LOG_WIDTH}>
          <AdminLog />
        </Fit>
      )}

      {/* 管理後台：快捷登錄設置 */}
      {view.page === "admin" && (
        <div className="specScreen-admin">
          <div className="specScreen-adminHead">
            快捷登錄設置
            <span className="specScreen-adminSave">保存</span>
          </div>
          {["指紋登錄", "刷臉登錄"].map((label) => (
            <div key={label} className="specScreen-adminRow">
              <span className="specScreen-toggle specScreen-toggle--on">
                <i className="specScreen-toggleKnob" />
              </span>
              <span>{label}，當次登錯</span>
              <span className="specScreen-adminInput">請輸入</span>
              <span>次，自動切換至密碼登錄方式。</span>
              <span className="specScreen-adminWarn">
                0代表不限制，請謹慎填寫
              </span>
            </div>
          ))}
          <div className="specScreen-adminRow">
            <span>
              <em className="specScreen-adminWarn">*</em>海月密鑰
            </span>
            <span className="specScreen-adminInput specScreen-adminInput--wide">
              請輸入海月密鑰
            </span>
          </div>
          <div className="specScreen-adminHint">
            以上設置用於開啟或關閉XXAPP的快捷登錄功能。
          </div>
        </div>
      )}

      {/* 手機 */}
      {view.page !== "admin" && view.page !== "log" && (
        <div className="specScreen-phone">
          {/* 頂欄 */}
          <div className="specScreen-bar">
            <i className="specScreen-back" />
            {view.title}
          </div>

          <Body view={view} />

          {/* 換了一頁 → 上一頁的彈窗與面板直接拿掉 */}
          <AnimatePresence key={view.page}>
            {/* 遮罩 */}
            {(dialog || sheet) && (
              <motion.div
                key="mask"
                className="specScreen-mask"
                {...SPEC_SCREEN_FADE}
              />
            )}

            {/* 置中的彈窗：標題 → 內文 → 勾選 → 按鈕 */}
            {dialog && (
              <div key="dialog" className="specScreen-dialogBox">
                <motion.div
                  className="specScreen-dialog"
                  {...SPEC_SCREEN_DIALOG_POP}
                >
                  {dialog.title && (
                    <div className="specScreen-dialogTitle">{dialog.title}</div>
                  )}
                  <motion.div
                    key={dialog.text}
                    className="specScreen-dialogText"
                    {...SPEC_SCREEN_TEXT_SWAP}
                  >
                    {dialog.text}
                  </motion.div>
                  {dialog.check && (
                    <div className="specScreen-dialogCheck">
                      <i className="specScreen-checkbox" />
                      {dialog.check}
                    </div>
                  )}
                  {dialog.buttons.length > 0 && (
                    <div className="specScreen-dialogBtns">
                      {dialog.buttons.map((label) => (
                        <Tap
                          key={label}
                          className="specScreen-dialogBtn"
                          to={view.taps?.[label]}
                          label={label}
                        >
                          {label}
                        </Tap>
                      ))}
                    </div>
                  )}
                </motion.div>
              </div>
            )}

            {/* 貼底的面板：優先級、切換登錄、交易密碼 */}
            {sheet && (
              <motion.div
                key={sheet}
                className="specScreen-sheet"
                {...SPEC_SCREEN_SHEET_RISE}
              >
                {sheet === "tradePwd" ? (
                  <>
                    <div className="specScreen-sheetTitle">交易密碼</div>
                    <div className="specScreen-sheetHint">
                      您已開通快捷支付，是否切換？
                    </div>
                    <div className="specScreen-pwd">
                      {BIOMETRIC_LOGIN_PWD_CELLS.map((cell) => (
                        <span key={cell} className="specScreen-pwdCell" />
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="specScreen-sheetTitle">
                      {sheet === "priority" ? "設置登錄優先級" : "切換登錄"}
                    </div>
                    {view.options.map((option) => (
                      <div
                        key={option}
                        className={clsx(
                          "specScreen-option",
                          sheet === "priority" &&
                            option === view.priority &&
                            "specScreen-option--picked",
                        )}
                      >
                        {option}
                      </div>
                    ))}
                    {sheet === "switch" && (
                      <div className="specScreen-option specScreen-option--cancel">
                        取消
                      </div>
                    )}
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* 本期新增的是哪幾列，畫在手機框外 */}
      {view.isNewMarked && (
        <NewMark boxRef={boxRef} sceneId={`${view.page}-${view.kind}`} />
      )}

      {/* 按了確定之後去哪：視窗不夠高時貼在底部 */}
      <div className="specScreen-noteDock">
        <AnimatePresence initial={false}>
          {view.note && (
            <Fold key="note">
              <p className="specScreen-note">
                <strong>按確定之後</strong>
                {view.note}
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
