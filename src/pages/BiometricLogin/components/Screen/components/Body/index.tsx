import {
  BIOMETRIC_LOGIN_GESTURE_DOTS,
  BIOMETRIC_LOGIN_PWD_CELLS,
} from "../../../../constants"
import type { BiometricLoginPage, BiometricLoginView } from "../../../../types"
import BioIcon from "../BioIcon"
import Fold from "@/components/SpecPage/components/Fold"
import clsx from "clsx"
import { AnimatePresence } from "framer-motion"
import { memo, type ComponentType } from "react"

type BodyProps = {
  /** 整個示意畫面要顯示什麼 */
  view: BiometricLoginView
}

/** 登錄頁底部：服務熱線與三個入口 */
const Hotline = memo(() => (
  <div className="specScreen-hotline">
    <div className="specScreen-hotlineTitle">XX服務熱線</div>
    <div className="specScreen-hotlineItems">
      {["專屬頻道", "官方服務熱線", "客服"].map((label) => (
        <div key={label} className="specScreen-hotlineItem">
          <i className="specScreen-hotlineIcon" />
          {label}
        </div>
      ))}
    </div>
  </div>
))

Hotline.displayName = "Hotline"

/** 識別時跳出的小視窗：一句話、再次嘗試、取消 */
const Prompt = memo(({ view }: BodyProps) => (
  <AnimatePresence initial={false}>
    {(view.scan === "busy" || view.scan === "retry") && (
      <Fold key="prompt">
        <div className="specScreen-prompt">
          {view.scanText && (
            <div className="specScreen-promptText">{view.scanText}</div>
          )}
          {view.scan === "retry" && (
            <div className="specScreen-promptBtn">再次嘗試面容ID</div>
          )}
          <div className="specScreen-promptBtn">取消</div>
        </div>
      </Fold>
    )}
  </AnimatePresence>
))

Prompt.displayName = "Prompt"

/** 設置類頁面：一組一組的列 */
const ListPage = memo(({ view }: BodyProps) => (
  <div className="specScreen-list">
    {view.groups.map((group, index) => (
      <div key={index} className="specScreen-group">
        {group.title && (
          <div className="specScreen-groupHead">
            {group.title}
            <span className="specScreen-groupHint">{group.hint}</span>
          </div>
        )}
        {group.rows.map((row) => (
          <div
            key={row.label}
            className="specScreen-row"
            data-new={row.isNew || undefined}
          >
            <span className="specScreen-rowLabel">{row.label}</span>
            {row.hint && <span className="specScreen-rowHint">{row.hint}</span>}
            <span className="specScreen-rowValue">{row.value}</span>
            {row.toggle === undefined ? (
              <i className="specScreen-arrow" />
            ) : (
              <span
                className={clsx(
                  "specScreen-toggle",
                  row.toggle && "specScreen-toggle--on",
                )}
              >
                <i className="specScreen-toggleKnob" />
              </span>
            )}
          </div>
        ))}
      </div>
    ))}
  </div>
))

ListPage.displayName = "ListPage"

/** 安全驗證：手機、郵箱、谷歌 */
const VerifyPage = memo(() => (
  <div className="specScreen-form">
    <div className="specScreen-formTitle">
      短信驗證<span className="specScreen-formTab">語音播報</span>
    </div>
    <div className="specScreen-input">
      請輸入驗證碼<span className="specScreen-inputBtn">發送</span>
    </div>
    <div className="specScreen-formHint">驗證碼發送至 965***896</div>
    <div className="specScreen-formTitle">郵箱驗證</div>
    <div className="specScreen-input">
      請輸入驗證碼<span className="specScreen-inputBtn">發送</span>
    </div>
    <div className="specScreen-formHint">驗證碼發送至 jo***6@outlook.com</div>
    <div className="specScreen-formTitle">谷歌驗證</div>
    <div className="specScreen-input">
      請輸入谷歌驗證碼<span className="specScreen-inputBtn">粘貼</span>
    </div>
    <div className="specScreen-formHint">
      說明：
      <br />
      1、以上安全項請至少驗證2項；其中手機驗證必填；
      <br />
      2、驗證時，請確認已經綁定相關安全項；
    </div>
    <div className="specScreen-submit">確定</div>
  </div>
))

VerifyPage.displayName = "VerifyPage"

/** 指紋驗證／面容驗證 */
const ScanPage = memo(({ view }: BodyProps) => (
  <div className="specScreen-center">
    <div
      className={clsx(
        "specScreen-bio",
        "specScreen-bio--large",
        view.scan === "done" && "specScreen-bio--done",
      )}
    >
      <BioIcon kind={view.kind} />
    </div>
    <div className="specScreen-bioText">
      {view.scan === "idle" && (view.scanText ?? `請驗證${view.name}`)}
    </div>
    <Prompt view={view} />
  </div>
))

ScanPage.displayName = "ScanPage"

/** 身份驗證：輸入支付密碼 */
const PayPwdPage = memo(({ view }: BodyProps) => (
  <div className="specScreen-form">
    <div className="specScreen-formHint">請輸入支付密碼，完成身份驗證</div>
    <div className="specScreen-pwd">
      {BIOMETRIC_LOGIN_PWD_CELLS.map((cell) => (
        <span key={cell} className="specScreen-pwdCell">
          {view.isPwdFilled && "*"}
        </span>
      ))}
    </div>
    <div className="specScreen-submit">確定</div>
  </div>
))

PayPwdPage.displayName = "PayPwdPage"

/** 指紋登錄／面容登錄 */
const BioLoginPage = memo(({ view }: BodyProps) => {
  const isDone = view.scan === "done"

  return (
    <div className="specScreen-center">
      <div className="specScreen-logo">XX logo</div>
      {isDone && <div className="specScreen-user">YH**1</div>}
      <div className={clsx("specScreen-bio", isDone && "specScreen-bio--done")}>
        <BioIcon kind={view.kind} />
      </div>
      <div className="specScreen-bioText">
        {isDone ? view.scanText : `點擊進行${view.name}登錄`}
      </div>
      <Prompt view={view} />
      <div className="specScreen-links">
        註冊
        <i className="specScreen-linkGap" />
        {view.scan === "idle" ? view.idleLink : "切換登錄"}
      </div>
      <Hotline />
    </div>
  )
})

BioLoginPage.displayName = "BioLoginPage"

/** 密碼登錄 */
const PwdLoginPage = memo(({ view }: BodyProps) => (
  <div className="specScreen-center">
    <div className="specScreen-logo">XX logo</div>
    <div className="specScreen-tabs">
      <span className="specScreen-tab specScreen-tab--active">帳號</span>
      <span className="specScreen-tab">手機號</span>
      <span className="specScreen-tab">郵箱</span>
    </div>
    <div className="specScreen-input specScreen-input--wide">請輸入帳號</div>
    <div className="specScreen-input specScreen-input--wide">
      請輸入您的密碼
    </div>
    <div className="specScreen-remember">
      <span>記住密碼</span>
      <span className="specScreen-forget">忘記密碼？</span>
    </div>
    <div className="specScreen-submit specScreen-submit--wide">登錄</div>
    <div className="specScreen-links">
      註冊
      <i className="specScreen-linkGap" />
      {view.link}
    </div>
    <Hotline />
  </div>
))

PwdLoginPage.displayName = "PwdLoginPage"

/** 驗證手勢密碼 */
const GesturePage = memo(({ view }: BodyProps) => (
  <div className="specScreen-center">
    <div className="specScreen-logo">icon</div>
    <div className="specScreen-bioText">請繪製解鎖圖案</div>
    <div className="specScreen-dots">
      {BIOMETRIC_LOGIN_GESTURE_DOTS.map((dot) => (
        <i key={dot} className="specScreen-dot" />
      ))}
    </div>
    <div className="specScreen-links">
      登錄密碼
      <i className="specScreen-linkGap" />
      {view.link}
    </div>
  </div>
))

GesturePage.displayName = "GesturePage"

/** 登錄後的首頁、交易頁：內容不是這份規格的重點，用色塊代替 */
const BlankPage = memo(() => (
  <div className="specScreen-blank">
    <i className="specScreen-blankHero" />
    <i className="specScreen-blankLine" />
    <i className="specScreen-blankLine specScreen-blankLine--short" />
    <i className="specScreen-blankCard" />
    <i className="specScreen-blankCard" />
  </div>
))

BlankPage.displayName = "BlankPage"

/** 每一頁畫什麼，管理後台不在手機裡 */
const PAGES: Record<BiometricLoginPage, ComponentType<BodyProps> | null> = {
  setting: ListPage,
  bind: ListPage,
  security: ListPage,
  loginSet: ListPage,
  verify: VerifyPage,
  scan: ScanPage,
  payPwd: PayPwdPage,
  bioLogin: BioLoginPage,
  pwdLogin: PwdLoginPage,
  gesture: GesturePage,
  home: BlankPage,
  trade: BlankPage,
  admin: null,
  log: null,
}

/** 手機裡那一頁的內容 */
const Body = memo(({ view }: BodyProps) => {
  const Page = PAGES[view.page]

  if (!Page) return null

  return <Page view={view} />
})

Body.displayName = "Body"

export default Body
