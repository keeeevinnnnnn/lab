import type { SpecLayer } from "@/components/SpecPage/types"

/**
 * 生物識別的種類：
 * finger → 指紋
 * face → 面容
 */
export type BiometricLoginKind = "finger" | "face"

/**
 * 示意畫面停在哪一頁：
 * setting → 我的-設置
 * bind → 認證與綁定
 * security → 安全中心
 * loginSet → 登錄設置
 * verify → 安全驗證（手機、郵箱、谷歌）
 * scan → 指紋驗證／面容驗證
 * payPwd → 身份驗證（支付密碼）
 * bioLogin → 指紋登錄／面容登錄
 * pwdLogin → 密碼登錄
 * gesture → 手勢密碼
 * home → 登錄後的首頁
 * trade → 交易頁
 * admin → 管理後台的快捷登錄設置
 * log → 管理後台的操作日誌
 */
// prettier-ignore
export type BiometricLoginPage = "setting" | "bind" | "security" | "loginSet" | "verify" | "scan" | "payPwd" | "bioLogin" | "pwdLogin" | "gesture" | "home" | "trade" | "admin" | "log"

/**
 * 識別進行到哪：
 * idle → 還沒開始
 * busy → 識別中
 * retry → 沒檢測到，可以再試
 * done → 識別成功
 */
export type BiometricLoginScan = "idle" | "busy" | "retry" | "done"

/**
 * 從底部升上來的面板：
 * priority → 設置登錄優先級
 * switch → 切換登錄
 * tradePwd → 交易密碼
 */
export type BiometricLoginSheet = "priority" | "switch" | "tradePwd"

/** 置中的彈窗 */
export type BiometricLoginDialog = {
  title?: string
  text: string
  /** 可以勾選的一行 */
  check?: string
  buttons: string[]
}

/** 示意畫面的狀態 */
export type BiometricLoginState = {
  page: BiometricLoginPage
  /** 正在看的這一種，ID 是不是開啟 */
  isIdOn: boolean
  /** 正在看的這一種，快捷登錄是不是開啟 */
  isLoginOn: boolean
  /** 另一種的快捷登錄是不是開啟 */
  isOtherLoginOn: boolean
  /** 識別進行到哪 */
  scan: BiometricLoginScan
  /** 識別畫面上的一句話 */
  scanText: string | null
  /** 支付密碼輸入完了 */
  isPwdFilled: boolean
  dialog: BiometricLoginDialog | null
  sheet: BiometricLoginSheet | null
  /** 按了確定之後去哪，原文寫在畫面外的 */
  note: string | null
  /** 彈窗上的鈕按了去哪一張：只填原文寫了去處的，原文明講沒寫的填 null */
  taps?: Record<string, BiometricLoginSceneKey | null>
  /** 蓋在畫面上的那一層是誰跳的，有疑問的才標 */
  by?: SpecLayer
  /** 這張畫面在講本期新增的項目，手機框外標出是哪幾列 */
  isNewMarked?: boolean
  /** 這個畫面在示意什麼 */
  caption: string
}

/**
 * 情境：
 * set* → 設置頁的層級
 * on* → 開啟指紋ID／面容ID
 * off* → 關閉指紋ID／面容ID
 * ls* → 登錄設置的開啟與關閉
 * pr* → 登錄優先級
 * guide → 登錄成功後的引導彈窗
 * lg* → 登錄頁
 * chg* → 指紋或面容資料變更
 * admin → 管理後台
 * log → 後台操作日誌
 */
export type BiometricLoginSceneKey =
  | "setHome"
  | "setBind"
  | "setSecurity"
  | "onAsk"
  | "onUnsupported"
  | "onNotEnrolled"
  | "onNotBound"
  | "onVerify"
  | "onScan"
  | "onScanBusy"
  | "onScanRetry"
  | "onScanFail"
  | "onScanOk"
  | "onNoPayPwd"
  | "onPayPwd"
  | "onDone"
  | "onDoneAfter"
  | "onLocked"
  | "offAsk"
  | "offPayPwd"
  | "offDone"
  | "offLocked"
  | "lsOff"
  | "lsNeedId"
  | "lsVerify"
  | "lsOnDone"
  | "lsOn"
  | "lsOffAsk"
  | "lsOffPayPwd"
  | "lsOffDone"
  | "lsOffLocked"
  | "prBoth"
  | "prSheet"
  | "guide"
  | "lgBio"
  | "lgPrompt"
  | "lgRetry"
  | "lgFail"
  | "lgOk"
  | "lgTooMany"
  | "lgPwd"
  | "lgSwitch"
  | "lgGesture"
  | "lgGestureOff"
  | "lgNoQuick"
  | "chgLogin"
  | "chgLoginSample"
  | "chgLoginAfter"
  | "chgPay"
  | "chgPayAfter"
  | "admin"
  | "log"

/**
 * 規則連過去的畫面：
 * 只寫情境 → 照目前正在看的那一種
 * 情境:種類 → 連同種類一起換，用在只有某一種才看得到的問題
 */
export type BiometricLoginPickKey =
  BiometricLoginSceneKey | `${BiometricLoginSceneKey}:${BiometricLoginKind}`

/** 設置類頁面的一列 */
export type BiometricLoginRow = {
  label: string
  /** 名稱旁的小字 */
  hint?: string
  /** 右邊的值 */
  value?: string
  /** 右邊是開關，值是開或關 */
  toggle?: boolean
  /** 這次新增的 */
  isNew?: boolean
}

/** 設置類頁面的一組 */
export type BiometricLoginGroup = {
  title?: string
  hint?: string
  rows: BiometricLoginRow[]
}

/** 整個示意畫面要顯示什麼 */
export type BiometricLoginView = BiometricLoginState & {
  kind: BiometricLoginKind
  /** 指紋或面容 */
  name: string
  /** 手機頂欄的標題 */
  title: string
  /** 設置類頁面的內容，其他頁是空的 */
  groups: BiometricLoginGroup[]
  /** 密碼登錄頁與手勢頁右邊那顆連結 */
  link: string
  /** 快捷登錄頁還沒開始識別時右邊那顆連結 */
  idleLink: string
  /** 優先登錄方式選了哪個 */
  priority: string
  /** 底部面板的選項 */
  options: string[]
}
