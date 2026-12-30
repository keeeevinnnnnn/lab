import {
  PORTAL_LANG_MENU,
  PORTAL_LANGS_AFTER,
  PORTAL_LANGS_NOW,
  PORTAL_MIXED_CRUMB,
  PORTAL_MIXED_SHOT,
} from "../../../../constants"
import type { PortalLangView } from "../../../../types"
import { ShotContext } from "../../shotContext"
import useSyncScroll from "../../useSyncScroll"
import Icon from "../Icon"
import LoginShot from "../LoginShot"
import Mark from "../Mark"
import PageShot from "../PageShot"
import Pane from "../Pane"
import Sidebar from "../Sidebar"
import styles from "./index.module.scss"
import clsx from "clsx"
import { memo } from "react"

type LangListProps = {
  langs: string[]
  /** 每一種前面有國旗 */
  hasFlag?: boolean
}

/** 語言清單：國旗 → 名稱 → 單選圓點，目前選的是英文 */
const LangList = memo(({ langs, hasFlag }: LangListProps) => (
  <div className="langScreen-list">
    {langs.map((lang) => (
      <div
        key={lang}
        className={clsx(
          "langScreen-lang",
          lang === "English" && "langScreen-lang--on",
        )}
      >
        {hasFlag && <Flag lang={lang} />}
        {lang}
        <i className="langScreen-radio" />
      </div>
    ))}
  </div>
))

type FlagProps = {
  lang: string
}

/** 圓形國旗 */
const Flag = memo(({ lang }: FlagProps) => (
  <i
    className={clsx(
      "langScreen-flag",
      lang === "English" ? "langScreen-flag--en" : "langScreen-flag--zh",
    )}
  />
))

type LangScreenProps = {
  /** 正在講哪一張 */
  view: PortalLangView
}

/** 語言切換的示意畫面：在哪裡切、登入頁、混著英文的列表，都是兩張一起看 */
const LangScreen = memo(({ view }: LangScreenProps) => {
  const { events } = useSyncScroll()

  if (view === "listNow" || view === "listAfter")
    return (
      <div className={clsx(styles.langScreen, "langScreen--side")}>
        {/* 現在：側邊欄最後一項 */}
        <Pane isAfter={false} word="側邊欄最後一項">
          <Sidebar
            items={PORTAL_LANG_MENU}
            footer={
              <Mark isFocused={view === "listNow"} isBlock>
                <div className="langScreen-drop">
                  <Icon name="globe" />
                  English
                  <Icon name="down" className="langScreen-arrow" />
                </div>
                <LangList langs={PORTAL_LANGS_NOW} hasFlag />
              </Mark>
            }
          />
        </Pane>

        {/* 改版後：Account 選單裡的 Language Preference */}
        <Pane isAfter word="點頭像的選單">
          <Sidebar
            items={PORTAL_LANG_MENU}
            account={
              <div className="langScreen-account">
                <div className="langScreen-item">Personal Center</div>
                <div className="langScreen-item">Change password</div>
                <Mark isFocused={view === "listAfter"} isBlock>
                  <div className="langScreen-item">
                    Language Preference
                    <Icon name="down" className="langScreen-arrow" />
                  </div>
                  <LangList langs={PORTAL_LANGS_AFTER} />
                </Mark>
                <div className="langScreen-item">Log Out</div>
              </div>
            }
          />
        </Pane>
      </div>
    )

  if (view === "mixed")
    return (
      <div className={styles.langScreen} {...events}>
        {[false, true].map((isFilipino) => (
          <ShotContext.Provider
            key={String(isFilipino)}
            value={{ words: [], focus: null, isAfter: isFilipino }}
          >
            <Pane
              isAfter={isFilipino}
              label={isFilipino ? "切到 Filipino" : "English"}
            >
              <div className={clsx(isFilipino && "langScreen-mixed")}>
                <PageShot shot={PORTAL_MIXED_SHOT} crumb={PORTAL_MIXED_CRUMB} />
              </div>
            </Pane>
          </ShotContext.Provider>
        ))}
      </div>
    )

  /** 改版後的做法是下拉整個拿掉 */
  const isRemoved = view === "loginAfter"

  return (
    <div className={styles.langScreen}>
      <Pane isAfter={false} word="有下拉、有國旗">
        <LoginShot
          label=""
          hint="Google CAPTCHA"
          lang={
            <Mark isFocused={view === "loginNow"} isBlock>
              <div className="langScreen-drop">
                English
                <Flag lang="English" />
                <Icon name="down" />
              </div>
            </Mark>
          }
        />
      </Pane>

      <Pane
        isAfter
        word={isRemoved ? "下拉整個拿掉" : "留著下拉，拿掉國旗"}
        asks={["兩種做法選一種"]}
        isOpen
      >
        <LoginShot
          label="Authenticator Code"
          hint="Enter 6-digit code"
          lang={
            <Mark isFocused={view !== "loginNow"} isEmpty={isRemoved} isBlock>
              <div
                className={clsx(
                  "langScreen-drop",
                  isRemoved && "langScreen-drop--gone",
                )}
              >
                English
                <Icon name="down" />
              </div>
            </Mark>
          }
        />
      </Pane>
    </div>
  )
})

export default LangScreen
