import type {
  BiometricLoginGroup,
  BiometricLoginKind,
  BiometricLoginPage,
  BiometricLoginPickKey,
  BiometricLoginSceneKey,
  BiometricLoginState,
  BiometricLoginView,
} from "./types"
import type { SpecSection } from "@/components/SpecPage/types"

/** 兩種生物識別的叫法 */
export const BIOMETRIC_LOGIN_NAMES: Record<BiometricLoginKind, string> = {
  finger: "指紋",
  face: "面容",
}

/** 換看指紋或面容的兩格 */
export const BIOMETRIC_LOGIN_KIND_TABS: {
  value: BiometricLoginKind
  label: string
}[] = [
  { value: "finger", label: "指紋" },
  { value: "face", label: "面容" },
]

/** 支付密碼的六格 */
export const BIOMETRIC_LOGIN_PWD_CELLS = [0, 1, 2, 3, 4, 5]

/** 後台操作日誌示意表格的設計寬度 */
export const BIOMETRIC_LOGIN_LOG_WIDTH = 900

/** 後台操作日誌的欄名 */
export const BIOMETRIC_LOGIN_LOG_HEAD = [
  "事件描述",
  "日誌記錄時間",
  "操作對象",
  "狀態",
  "設備",
  "IP",
]

/** 後台操作日誌的示意資料 */
// prettier-ignore
export const BIOMETRIC_LOGIN_LOG_ROWS = [
  { event: "開啟面容id", time: "261224 101502", target: "系統", isOk: true, device: "—", ip: "—" },
  { event: "開啟指紋id", time: "261224 101522", target: "YH000001", isOk: true, device: "iPhone 15 Pro", ip: "203.0.113.24（中國，上海）" },
  { event: "開啟指紋登錄", time: "261224 101540", target: "YH000001", isOk: true, device: "iPhone 15 Pro", ip: "203.0.113.24（中國，上海）" },
  { event: "設置登錄優先級", time: "261224 101611", target: "YH000001", isOk: true, device: "iPhone 15 Pro", ip: "203.0.113.24（中國，上海）" },
  { event: "開啟面容支付", time: "261224 113205", target: "YH000002", isOk: false, device: "Galaxy S24", ip: "198.51.100.7（—）" },
  { event: "開啟面容支付", time: "261224 113248", target: "YH000002", isOk: true, device: "Galaxy S24", ip: "198.51.100.7（—）" },
  { event: "設置支付優先級", time: "261224 113310", target: "YH000002", isOk: true, device: "Galaxy S24", ip: "198.51.100.7（—）" },
  { event: "關閉指紋登錄", time: "261224 154733", target: "YH000001", isOk: true, device: "iPhone 15 Pro", ip: "203.0.113.24（中國，上海）" },
]

/** 手勢密碼的九個點 */
export const BIOMETRIC_LOGIN_GESTURE_DOTS = [0, 1, 2, 3, 4, 5, 6, 7, 8]

/** 進頁面時的情境 */
export const BIOMETRIC_LOGIN_DEFAULT_SCENE: BiometricLoginSceneKey = "lgBio"

/** 每一個情境 */
// prettier-ignore
const SCENE_LIST: { value: BiometricLoginSceneKey; label: string; isHidden: true }[] = [
  { value: "setHome", label: "設置頁", isHidden: true },
  { value: "setBind", label: "認證與綁定", isHidden: true },
  { value: "setSecurity", label: "安全中心", isHidden: true },
  { value: "onAsk", label: "開啟 ID：確認彈窗", isHidden: true },
  { value: "onUnsupported", label: "開啟 ID：設備不支持", isHidden: true },
  { value: "onNotEnrolled", label: "開啟 ID：設備沒設置", isHidden: true },
  { value: "onNotBound", label: "開啟 ID：安全項沒綁定", isHidden: true },
  { value: "onVerify", label: "開啟 ID：安全驗證", isHidden: true },
  { value: "onScan", label: "開啟 ID：識別", isHidden: true },
  { value: "onScanBusy", label: "開啟 ID：識別中", isHidden: true },
  { value: "onScanRetry", label: "開啟 ID：沒檢測到人臉", isHidden: true },
  { value: "onScanFail", label: "開啟 ID：識別失敗", isHidden: true },
  { value: "onScanOk", label: "開啟 ID：識別成功", isHidden: true },
  { value: "onNoPayPwd", label: "開啟 ID：沒設交易密碼", isHidden: true },
  { value: "onPayPwd", label: "開啟 ID：身份驗證", isHidden: true },
  { value: "onDone", label: "開啟 ID：成功", isHidden: true },
  { value: "onDoneAfter", label: "開啟 ID：成功之後", isHidden: true },
  { value: "onLocked", label: "開啟 ID：密碼錯超過 5 次", isHidden: true },
  { value: "offAsk", label: "關閉 ID：確認彈窗", isHidden: true },
  { value: "offPayPwd", label: "關閉 ID：身份驗證", isHidden: true },
  { value: "offDone", label: "關閉 ID：成功", isHidden: true },
  { value: "offLocked", label: "關閉 ID：密碼錯超過 5 次", isHidden: true },
  { value: "lsOff", label: "登錄設置：都沒開", isHidden: true },
  { value: "lsNeedId", label: "開啟登錄：ID 沒開", isHidden: true },
  { value: "lsVerify", label: "開啟登錄：ID 驗證", isHidden: true },
  { value: "lsOnDone", label: "開啟登錄：成功", isHidden: true },
  { value: "lsOn", label: "登錄設置：已開啟", isHidden: true },
  { value: "lsOffAsk", label: "關閉登錄：確認彈窗", isHidden: true },
  { value: "lsOffPayPwd", label: "關閉登錄：身份驗證", isHidden: true },
  { value: "lsOffDone", label: "關閉登錄：成功", isHidden: true },
  { value: "lsOffLocked", label: "關閉登錄：密碼錯超過 5 次", isHidden: true },
  { value: "prBoth", label: "優先登錄方式", isHidden: true },
  { value: "prSheet", label: "設置登錄優先級", isHidden: true },
  { value: "guide", label: "引導彈窗", isHidden: true },
  { value: "lgBio", label: "快捷登錄頁", isHidden: true },
  { value: "lgPrompt", label: "登錄：識別", isHidden: true },
  { value: "lgRetry", label: "登錄：識別中", isHidden: true },
  { value: "lgFail", label: "登錄：識別失敗", isHidden: true },
  { value: "lgOk", label: "登錄：識別成功", isHidden: true },
  { value: "lgTooMany", label: "登錄：失敗次數過多", isHidden: true },
  { value: "lgPwd", label: "密碼登錄頁", isHidden: true },
  { value: "lgSwitch", label: "切換登錄", isHidden: true },
  { value: "lgGesture", label: "手勢密碼：開了快捷登錄", isHidden: true },
  { value: "lgGestureOff", label: "手勢密碼：沒開快捷登錄", isHidden: true },
  { value: "lgNoQuick", label: "沒開快捷登錄點生物識別", isHidden: true },
  { value: "chgLogin", label: "資料變更：登錄", isHidden: true },
  { value: "chgLoginSample", label: "資料變更：示例畫面的寫法", isHidden: true },
  { value: "chgLoginAfter", label: "資料變更：切到密碼登錄", isHidden: true },
  { value: "chgPay", label: "資料變更：支付", isHidden: true },
  { value: "chgPayAfter", label: "資料變更：切到交易密碼", isHidden: true },
  { value: "admin", label: "管理後台", isHidden: true },
  { value: "log", label: "操作日誌", isHidden: true },
]

/** 可以切過去的畫面：每個情境，加上指定種類的兩版。都從規格內容點過去，不放進欄頭 */
export const BIOMETRIC_LOGIN_SCENES: {
  value: BiometricLoginPickKey
  label: string
  isHidden: true
}[] = SCENE_LIST.flatMap((scene) => [
  scene,
  { ...scene, value: `${scene.value}:finger` as const },
  { ...scene, value: `${scene.value}:face` as const },
])

/** 把規則連過去的畫面拆成情境與種類，沒指定種類就是 null */
export const parseBiometricLoginPick = (
  value: BiometricLoginPickKey,
): { scene: BiometricLoginSceneKey; kind: BiometricLoginKind | null } => {
  const found = SCENE_LIST.find(
    (item) => value === item.value || value.startsWith(`${item.value}:`),
  )
  const scene = found?.value ?? BIOMETRIC_LOGIN_DEFAULT_SCENE
  if (value === `${scene}:finger`) return { scene, kind: "finger" }
  if (value === `${scene}:face`) return { scene, kind: "face" }
  return { scene, kind: null }
}

/** 什麼都還沒開的認證與綁定頁 */
const BASE: BiometricLoginState = {
  page: "bind",
  isIdOn: false,
  isLoginOn: false,
  isOtherLoginOn: false,
  scan: "idle",
  scanText: null,
  isPwdFilled: false,
  dialog: null,
  sheet: null,
  note: null,
  caption: "",
}

/** 支付密碼錯超過 5 次的彈窗 */
const LOCKED_DIALOG = {
  text: "您的支付密碼錯誤已超過5次，請明日再試或修改後再試！",
  buttons: ["確定"],
}

/** 某一種生物識別的每個情境。彈窗文案照原文，原文把指紋與面容寫反的地方也照寫 */
const buildStates = (
  kind: BiometricLoginKind,
): Record<BiometricLoginSceneKey, BiometricLoginState> => {
  const b = BIOMETRIC_LOGIN_NAMES[kind]
  const isFace = kind === "face"
  /** ID 已開啟的認證與綁定頁 */
  const idOn = { ...BASE, isIdOn: true }
  /** ID 已開啟、登錄還沒開的登錄設置頁 */
  const loginSet = { ...idOn, page: "loginSet" as const }
  /** 快捷登錄已開啟的登錄設置頁 */
  const loginOn = { ...loginSet, isLoginOn: true }
  /** 快捷登錄頁 */
  const bioLogin = { ...loginOn, page: "bioLogin" as const }
  /** 支付密碼輸入完 */
  const pwdFilled = { page: "payPwd" as const, isPwdFilled: true }

  // prettier-ignore
  return {
    setHome: { ...BASE, page: "setting", isNewMarked: true, caption: "我的-設置：新增「認證與綁定」和「安全中心」兩個板塊。" },
    setBind: { ...BASE, isNewMarked: true, caption: `認證與綁定：新增「指紋ID」和「面容ID」開通入口，這裡看的是${b}。` },
    setSecurity: { ...BASE, page: "security", isNewMarked: true, caption: "安全中心：新增「登錄設置」和「支付設置」，其餘層級調整，邏輯未改。" },

    onAsk: { ...BASE, dialog: { text: `當您授權開啟${b}ID後，XX將同步為您開通${b}登錄和支付功能。`, buttons: ["暫不開啟", "立即開啟"] }, taps: { 暫不開啟: "setBind", 立即開啟: "onVerify" }, caption: `打開${b}ID 的開關：先問要不要開啟。` },
    onUnsupported: { ...BASE, dialog: { text: `抱歉，由於您的設備不支持${b}識別功能，無法開啟${b}ID。`, buttons: ["確定"] }, caption: `設備不支持${b}：提示後留在認證與綁定。` },
    onNotEnrolled: { ...BASE, dialog: { text: `請檢查您的設備系統已設置好${b}或是否支持${b}解鎖功能`, buttons: ["確定"] }, taps: { 確定: "setBind" }, caption: `設備支持、但手機系統裡還沒設置${b}：提示後回認證與綁定，完成設置再來。` },
    onNotBound: { ...BASE, dialog: { text: "開啟指紋ID需要進行安全驗證，請先完成手機、郵箱和谷歌綁定！", buttons: ["確定"] }, taps: { 確定: null }, caption: isFace ? "安全項未綁定或部分綁定。原文在面容這一版也寫「指紋ID」。" : "安全項未綁定或部分綁定：提示先去綁定。" },
    onVerify: { ...BASE, page: "verify", caption: "安全驗證：手機、郵箱、谷歌至少驗證 2 項，手機必填。" },
    onScan: { ...BASE, page: "scan", scanText: isFace ? "請保持面部在屏幕中央！" : null, caption: `安全驗證通過後，進${b}驗證。` },
    onScanBusy: { ...BASE, page: "scan", scan: "busy", scanText: isFace ? "檢測到人臉，識別中" : null, caption: isFace ? "檢測到人臉，識別中。" : "指紋識別中，可以按取消關閉。" },
    onScanRetry: { ...BASE, page: "scan", scan: isFace ? "retry" : "idle", scanText: isFace ? "請保持面部在屏幕中央！" : null, dialog: isFace ? null : { text: "指紋驗證失敗，請返回重試！", buttons: ["確定"] }, caption: isFace ? "超過 5 秒沒檢測到人臉：可以再次嘗試或取消。" : "指紋超過 5 秒未識別成功：原文說明寫「指紋識別失敗，請重試（如右圖）」，右圖的彈窗是這一句。" },
    onScanFail: { ...BASE, page: "scan", dialog: { text: `${b}驗證失敗，請返回重試！`, buttons: ["確定"] }, taps: { 確定: null }, caption: `${b}驗證失敗：提示後返回重試。` },
    onScanOk: { ...BASE, page: "scan", scan: "done", dialog: { text: `${b}驗證成功，請完成身份驗證！`, buttons: ["確定"] }, taps: { 確定: "onPayPwd" }, caption: `${b}驗證成功：按確定進交易密碼驗證。` },
    onNoPayPwd: { ...BASE, page: "scan", scan: "done", dialog: { text: "請先設置交易密碼以完成面容ID的身份驗證！", buttons: [] }, caption: isFace ? "還沒設置交易密碼：提示先去設置。這個彈窗原文只有文字，沒有畫面與按鈕。" : "還沒設置交易密碼。原文在指紋這一版也寫「面容ID」；這個彈窗沒有畫面與按鈕。" },
    onPayPwd: { ...BASE, page: "payPwd", caption: "身份驗證：輸入支付密碼。" },
    onDone: { ...BASE, ...pwdFilled, dialog: { text: `身份驗證通過，指紋ID開啟成功！您可前往設置-安全中心開啟${b}登錄和${b}支付功能`, buttons: ["確定"] }, taps: { 確定: "onDoneAfter" }, note: `跳轉至認證與綁定界面，同時${b}ID狀態為開啟狀態`, caption: isFace ? "校驗通過。原文在面容這一版也寫「指紋ID開啟成功」。" : "校驗通過：指紋ID 開啟成功。" },
    onDoneAfter: { ...idOn, caption: `回到認證與綁定，${b}ID 是開啟狀態。` },
    onLocked: { ...BASE, ...pwdFilled, dialog: LOCKED_DIALOG, taps: { 確定: "setBind" }, note: `跳轉至認證與綁定界面,${b}ID狀態未開啟，重試時重新走以邏輯`, caption: `支付密碼校驗錯誤且超過 5 次：${b}ID 沒開成。` },

    offAsk: { ...idOn, dialog: { text: `關閉${b}ID，您將不能使用${b}快捷登錄和支付功能，確定要關閉嗎？`, buttons: ["暫不關閉", "確定"] }, taps: { 暫不關閉: "onDoneAfter", 確定: "offPayPwd" }, caption: `關掉${b}ID 的開關：先問要不要關閉。` },
    offPayPwd: { ...idOn, page: "payPwd", caption: "按確定之後，輸入支付密碼完成身份驗證。" },
    offDone: { ...idOn, ...pwdFilled, dialog: { text: isFace ? "身份驗證通過，面容ID關閉成功！" : "身份驗證通過，刷臉支付關閉成功！", buttons: ["確定"] }, note: `跳轉至支付設置界面，${b}ID狀態為關閉狀態，同時各業務支付確定恢復為支付密碼方式，登錄切換至常規登錄方式`, caption: isFace ? "校驗通過：面容ID 關閉成功。" : "校驗通過。原文在指紋這一版寫的是「刷臉支付關閉成功」。" },
    offLocked: { ...idOn, ...pwdFilled, dialog: LOCKED_DIALOG, note: `跳轉至支付設置界面,${b}ID開啟狀態不變，重試時重複以上邏輯`, caption: `支付密碼校驗錯誤且超過 5 次：${b}ID 維持開啟。` },

    lsOff: { ...loginSet, caption: "登錄設置：指紋登錄、面容登錄都還沒開。" },
    lsNeedId: { ...BASE, page: "loginSet", dialog: { text: `請先去設置-認證與綁定開啟${b}ID`, buttons: [] }, caption: `${b}ID 沒開就去開${b}登錄：開啟失敗。提示長什麼樣原文沒畫，這裡用彈窗示意。` },
    lsVerify: { ...loginSet, page: "scan", scanText: isFace ? "請保持面部在屏幕中央！" : null, caption: `${b}ID 已開啟：做一次${b}ID 驗證，沒通過就回到這一步再驗。` },
    lsOnDone: { ...loginOn, dialog: { text: `開啟${b}登錄成功，您現在可以使用面容登錄XX了`, buttons: ["確定"] }, taps: { 確定: "lsOn" }, note: `開啟後，前端支持${b}快捷登錄方式`, caption: isFace ? "驗證通過：面容登錄開啟成功。" : "驗證通過。原文在指紋這一版寫的是「可以使用面容登錄XX了」。" },
    lsOn: { ...loginOn, caption: `${b}登錄已開啟。` },
    lsOffAsk: { ...loginOn, dialog: { text: `關閉${b}ID登錄，您將不能使用${b}快捷登錄功能，確定要關閉嗎？`, buttons: ["暫不關閉", "確定"] }, taps: { 確定: "lsOffPayPwd" }, caption: `關掉${b}登錄的開關：先問要不要關閉。` },
    lsOffPayPwd: { ...loginOn, page: "payPwd", caption: "按確定之後，輸入支付密碼完成身份驗證。" },
    lsOffDone: { ...loginOn, ...pwdFilled, dialog: { text: "身份驗證通過，面容ID關閉成功！", buttons: ["確定"] }, note: "點擊“確定”跳轉至支付設置界面，指紋登錄或面容登錄狀態為關閉狀態，同時登錄切換至常規登錄方式", caption: "校驗通過。原文只在關閉指紋登錄畫了這個彈窗，文案寫的是「面容ID關閉成功」。" },
    lsOffLocked: { ...loginOn, ...pwdFilled, dialog: LOCKED_DIALOG, taps: { 確定: "lsOn" }, note: "點擊“確定”跳轉至登錄設置界面,指紋登錄或面容登錄開啟狀態不變", caption: `支付密碼錯誤超過 5 次：${b}登錄維持開啟。` },

    prBoth: { ...loginOn, isOtherLoginOn: true, caption: "兩種快捷登錄都開啟：可以設置優先登錄方式，默認是密碼登錄。" },
    prSheet: { ...loginOn, isOtherLoginOn: true, sheet: "priority", caption: "設置登錄優先級：只能單選，第一次展開選中默認登錄方式。" },

    guide: { ...BASE, page: "home", dialog: { text: "XX已支持指紋或面容登錄，您可前往我的-設置-安全中心開啟。", check: "不再提醒", buttons: ["暫不開啟", "去設置"] }, taps: { 去設置: "lsOff" }, caption: "後台開啟了快捷登錄、前端還沒開：登錄成功進首頁時提醒。" },

    lgBio: { ...bioLogin, caption: `開啟${b}登錄之後的登錄頁。點左邊任一列，看那一步的畫面；上面的按鈕可以換看指紋或面容。` },
    lgPrompt: { ...bioLogin, scan: "busy", scanText: isFace ? "請正對手機屏幕驗證人臉" : "請驗證指紋", by: "unknown", caption: `進登錄頁：開始${b}識別，可以按取消。` },
    lgRetry: { ...bioLogin, scan: isFace ? "retry" : "busy", scanText: isFace ? null : "指紋驗證中…", by: "unknown", caption: isFace ? "超過 5 秒攝像頭未捕捉到人臉：可以再次嘗試或取消。" : "指紋識別中。" },
    lgFail: { ...bioLogin, dialog: { text: `${b}識別失敗，請重試`, buttons: ["密碼登錄", "重試"] }, caption: "超過 5 秒未識別成功：提示識別失敗。" },
    lgOk: { ...bioLogin, scan: "done", scanText: `${b}識別完成，登錄成功！`, caption: "識別成功：展示用戶名，提示 3 秒後跳轉至 XX 首頁。" },
    lgTooMany: { ...bioLogin, dialog: { text: `${b}識別失敗次數過多，請用密碼登錄！`, buttons: ["密碼登錄", "關閉"] }, taps: { 密碼登錄: "lgPwd", 關閉: "lgBio" }, caption: "識別失敗超過後台配置的次數：請用密碼登錄。" },
    lgPwd: { ...loginOn, page: "pwdLogin", caption: "密碼登錄頁：下方多一個「生物識別」。" },
    lgSwitch: { ...loginOn, isOtherLoginOn: true, page: "pwdLogin", sheet: "switch", caption: "開啟了快捷登錄時點「生物識別」：選要切換到哪一種。" },
    lgGesture: { ...loginOn, page: "gesture", caption: "驗證手勢密碼，開啟了快捷登錄：右邊是「生物識別」。" },
    lgGestureOff: { ...BASE, page: "gesture", caption: "驗證手勢密碼，未開啟快捷登錄：右邊是「切換帳號」。" },
    lgNoQuick: { ...BASE, page: "pwdLogin", dialog: { text: "XX支持指紋和面容登錄，您可以登錄後前往設置-安全中心開啟。", buttons: [] }, caption: "未開啟快捷登錄時點「生物識別」：提示登錄後去開啟。這個彈窗原文只有文字，沒有畫面與按鈕。" },

    chgLogin: { ...bioLogin, dialog: { title: "設備授權風險提示：", text: `您的${b}ID發生變更，為了您帳戶安全請切換密碼登錄並重新設置！`, buttons: ["確定"] }, taps: { 確定: "chgLoginAfter" }, caption: `已開啟${b}登錄、設備上的${b}資料變了：打開 App 時提示。` },
    chgLoginSample: { ...bioLogin, dialog: { title: "設備授權風險提示：", text: `您的${b}ID發生變更，為了您的交易安全請切換密碼登錄並重新設置！`, buttons: ["確定"] }, taps: { 確定: "chgLoginAfter" }, caption: "原文示例畫面上的寫法：「為了您的交易安全」。文字規則寫的是「為了您帳戶安全」。" },
    chgLoginAfter: { ...BASE, page: "pwdLogin", caption: `按確定：關閉彈窗並自動切換至密碼登錄界面；${b}ID 與${b}登錄都已更新為關閉。` },
    chgPay: { ...loginOn, page: "trade", dialog: { title: "設備授權風險提示：", text: `您的${b}ID發生變更，為了您的交易安全請切換交易密碼支付並重新設置！`, buttons: ["確定"] }, taps: { 確定: "chgPayAfter" }, caption: `已開啟${b}支付、設備上的${b}資料變了：在交易安全驗證界面提示。原文畫面上另有一顆「取消」，在彈窗下方的支付驗證面板上。` },
    chgPayAfter: { ...BASE, page: "trade", sheet: "tradePwd", caption: "按確定：關閉彈窗並自動切換至交易密碼支付界面。" },

    admin: { ...BASE, page: "admin", caption: "管理後台的快捷登錄設置：指紋與面容各一個開關與一個登錯次數。" },
    log: { ...BASE, page: "log", caption: "管理後台操作日誌的示意：欄位照 10.1 的六項排。原文沒有這張畫面，表格長相與資料都是示意。" },
  }
}

/** 兩種生物識別各自的每個情境 */
const STATES: Record<
  BiometricLoginKind,
  Record<BiometricLoginSceneKey, BiometricLoginState>
> = {
  finger: buildStates("finger"),
  face: buildStates("face"),
}

/**
 * 全部彈窗提示：照情境的順序，從指紋版的每一張畫面取，同一句只留第一次。
 * 用在規格內容的提示總表（content.ts）
 */
export const getBiometricLoginPrompts = () => {
  const seen = new Set<string>()
  return SCENE_LIST.flatMap(({ value }) => {
    const { dialog } = STATES.finger[value]
    if (!dialog || seen.has(dialog.text)) return []
    seen.add(dialog.text)
    return { scene: value, text: dialog.text, buttons: dialog.buttons }
  })
}

/** 規則裡帶單位的數字：5s、5次、x次、2項 */
const NUMBER_PATTERN = /(\d+|[xX])\s?(s|秒|次|項|種)/g

/** 把一塊內容裡的每一段文字都取出來 */
const collectStrings = (value: unknown): string[] => {
  if (typeof value === "string") return [value]
  if (Array.isArray(value)) return value.flatMap(collectStrings)
  if (value && typeof value === "object")
    return Object.entries(value).flatMap(([key, child]) =>
      key === "type" || key === "scene" || key === "branches"
        ? []
        : collectStrings(child),
    )
  return []
}

/**
 * 規格內容裡每一句帶數字的話：照章節順序，同一句只留第一次。
 * 用在規格內容的數字總表（content.ts），第 11 章是引用前面的原文，不算
 */
export const getBiometricLoginNumbers = (
  sections: SpecSection<BiometricLoginPickKey>[],
) => {
  const seen = new Set<string>()
  return sections
    .filter((section) => !section.tone)
    .flatMap((section) =>
      section.items.flatMap((item) =>
        collectStrings(item.blocks.filter((block) => block.type !== "journey"))
          .flatMap((text) => text.split(/[。；;\n]/))
          .flatMap((raw) => {
            const line = raw.replace(/\[\[[\d.]+\]\]/g, "").replace(/^· /, "")
            const found = line.match(NUMBER_PATTERN)
            // 太短的是表格的列名，不是一句規則
            if (!found || line.length < 8 || seen.has(line)) return []
            seen.add(line)
            return { no: item.no, numbers: [...new Set(found)], line }
          }),
      ),
    )
}

/** 取某個情境的畫面狀態 */
export const getBiometricLoginSceneState = (
  value: BiometricLoginSceneKey,
  kind: BiometricLoginKind,
): BiometricLoginState => STATES[kind][value]

/** 手機頂欄的標題，指紋驗證／面容驗證另外算 */
const TITLES: Record<BiometricLoginPage, string> = {
  setting: "設置",
  bind: "認證與綁定",
  security: "安全中心",
  loginSet: "登錄設置",
  verify: "安全驗證",
  scan: "",
  payPwd: "身份驗證",
  bioLogin: "登錄",
  pwdLogin: "登錄",
  gesture: "登錄",
  home: "首頁",
  trade: "活動詳情",
  admin: "快捷登錄設置",
  log: "操作日誌",
}

/** 設置類頁面的內容，其他頁是空的 */
const getGroups = (
  state: BiometricLoginState,
  kind: BiometricLoginKind,
  priority: string,
): BiometricLoginGroup[] => {
  const isFace = kind === "face"
  const fingerLogin = isFace ? state.isOtherLoginOn : state.isLoginOn
  const faceLogin = isFace ? state.isLoginOn : state.isOtherLoginOn

  // prettier-ignore
  const pages: Partial<Record<BiometricLoginPage, BiometricLoginGroup[]>> = {
    setting: [
      { rows: [{ label: "頭像" }, { label: "帳號", value: "fadfas" }, { label: "戶名", value: "fadfas" }, { label: "收款碼" }] },
      { rows: [{ label: "認證與綁定", isNew: true }, { label: "安全中心", isNew: true }] },
      { rows: [{ label: "語言", value: "簡體中文" }, { label: "關於我們" }, { label: "版本", value: "v3.00151" }] },
    ],
    bind: [
      { rows: [{ label: "實名認證" }] },
      { rows: [{ label: "手機", value: "965***896" }, { label: "郵箱", value: "hu***2@outlook.com" }, { label: "谷歌驗證", toggle: false }] },
      { rows: [
        { label: "指紋ID", hint: "開啟後僅當前設備有效", toggle: !isFace && state.isIdOn, isNew: true },
        { label: "面容ID", hint: "開啟後僅當前設備有效", toggle: isFace && state.isIdOn, isNew: true },
      ] },
    ],
    security: [
      { rows: [{ label: "登錄密碼" }, { label: "更改交易密碼" }, { label: "免密支付" }, { label: "手勢解鎖", value: "已關閉" }] },
      { rows: [{ label: "登錄設置", isNew: true }, { label: "支付設置", isNew: true }] },
    ],
    loginSet: [
      { title: "快捷登錄", hint: "開啟後優先採用快捷登錄", rows: [{ label: "指紋登錄", toggle: fingerLogin }, { label: "面容登錄", toggle: faceLogin }] },
      { title: "登錄設置", hint: "開啟快捷登錄後，可以設置登錄優先級", rows: [{ label: "優先登錄方式", value: fingerLogin || faceLogin ? priority : "" }] },
    ],
  }

  return pages[state.page] ?? []
}

/**
 * 由畫面狀態算出整個示意畫面要顯示什麼。
 * 用在右側示意畫面（Screen）
 */
export const getBiometricLoginView = (
  state: BiometricLoginState,
  kind: BiometricLoginKind,
): BiometricLoginView => {
  const name = BIOMETRIC_LOGIN_NAMES[kind]
  const isFace = kind === "face"
  const fingerLogin = isFace ? state.isOtherLoginOn : state.isLoginOn
  const faceLogin = isFace ? state.isLoginOn : state.isOtherLoginOn
  /** 開啟的快捷登錄，照原文的排序：面容、指紋 */
  const quick = [
    ...(faceLogin ? ["面容登錄"] : []),
    ...(fingerLogin ? ["指紋登錄"] : []),
  ]
  const priority = "密碼登錄"

  return {
    ...state,
    kind,
    name,
    title: state.page === "scan" ? `${name}驗證` : TITLES[state.page],
    groups: getGroups(state, kind, priority),
    link:
      state.page === "gesture" && !state.isLoginOn ? "切換帳號" : "生物識別",
    idleLink: isFace ? "密碼登錄" : "帳號登錄",
    priority,
    options: state.sheet === "priority" ? [...quick, priority] : quick,
  }
}
