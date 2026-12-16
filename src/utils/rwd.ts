import isMobile from "is-mobile"

type FontRate = number
type UpdateKey = "mobile" | "desktop"

/**
 * iPadOS 13+ 的 Safari 把 UA 偽裝成 macOS（`Macintosh; Intel Mac OS X`），
 * 字串裡完全沒有 iPad，只靠 UA 認不出來，必須補特徵判斷。
 *
 * 這裡刻意「不用」is-mobile 內建的 `featureDetect`，它的條件是
 * `maxTouchPoints > 1 && UA 含 Macintosh && UA 含 Safari`，
 * 而 Mac 版 Chrome / Edge 的 UA 尾巴也帶 `Safari/537.36` token。
 * 觸控 Mac 一上市，這條就會把桌機判成平板。
 *
 * 改成要求「OS 級別」而不是「輸入裝置」的證據，兩道都要成立：
 * 1. `navigator.standalone` 只有 iOS / iPadOS 版 Safari 才有，macOS 版永遠沒有
 *    → Mac 就算加了觸控螢幕也不會被誤判
 * 2. iOS / iPadOS 上所有瀏覽器底層都是 WebKit，不會有 `userAgentData`（Chromium 專屬）
 *    → 反過來說，有 `userAgentData` 就一定是桌機瀏覽器
 *
 * 兩個特徵都是「有沒有」而不是「值是多少」，所以用 `in` 判斷，也避開 lib.dom 沒有型別的問題。
 * 認不出來時一律回 false（維持桌機版型＝現況），失敗方向是安全的。
 */
const isIPadOSWithDesktopUA = () => {
  if (typeof navigator === "undefined") return false

  return (
    navigator.maxTouchPoints > 1 &&
    "standalone" in navigator &&
    !("userAgentData" in navigator) &&
    /Macintosh/.test(navigator.userAgent)
  )
}

/**
 * 是否使用 H5 版型：手機 ＋ 平板。
 *
 * 全站唯一的版型判斷來源，`isMobile()` 請一律改呼叫這支。
 * `{ tablet: true }` 讓 Android 平板、舊 UA 的 iPad、Kindle Silk 也吃 H5，
 * iPadOS 13+ 由 `isIPadOSWithDesktopUA()` 另外補。
 *
 * 注意這是 UA 判斷不是寬度判斷，所以桌機瀏覽器把視窗縮到很窄仍然是 PC 版型。
 */
export const isH5Device = () =>
  isMobile({ tablet: true }) || isIPadOSWithDesktopUA()

/**
 * 桌機斷點。
 *
 * ok-web/src/utils/rwd.ts 寫死 900，這裡刻意改成對齊本專案 scss 的 `$breakpoint-desktop`。
 * 原因：若用 900，900~1023 這段會拿到桌機的 `1rem = 1px`，但樣式還在套 H5（390 設計稿）
 * 的 rem，大螢幕手機橫放（iPhone 16 Pro Max 橫向 956px）整頁會縮成 1/2.4。
 * 要改回與 ok-web 完全一致只需動這個常數。
 */
const DESKTOP_MIN_WIDTH = 1024

/** H5 設計稿寬度，`1rem` = 設計稿 1px */
const H5_DESIGN_WIDTH = 390

/**
 * 字體大小，需要針對不同版型做調整。
 *
 * 平板（`isH5Device()` 為 true）不看寬度一律走 H5 公式：版型既然由 UA 決定，
 * rem 基準就必須同源，否則 iPad 橫放（1080~1366px）會出現「H5 版型配 1rem = 1px」，
 * 整頁縮成 390 寬的窄長條。
 *
 * @param width - viewport 寬度
 * @param h5Device - 是否為手機／平板，預設取即時判斷；獨立成參數是為了好測試
 */
export const computedFontSize = (
  width: number,
  h5Device = isH5Device(),
): [FontRate, UpdateKey] => {
  if (h5Device || width < DESKTOP_MIN_WIDTH) {
    return [width / H5_DESIGN_WIDTH, "mobile"]
  }
  // 桌機版型是固定 px 設計稿（例：DailyRebate 桌機寬 1400px），所以 1rem = 1px
  return [1, "desktop"]
}

/** 上次已寫進 DOM 的值，用來擋掉重複寫入 */
let appliedFontSize = ""

/**
 * 依目前 viewport 寬度寫入根節點 font-size（全站 rem 佈局的基準）。
 *
 * 這裡不是在 CSS 用 `calc(100vw / 390)`，而是交給 JS，原因是桌機需要切成 `1rem = 1px`，
 * 純 CSS 做不到「同一份 rem 在手機等比縮放、桌機固定 1px」。
 *
 * 根 font-size 是高成本寫入（會觸發全站 style recalculation + layout），
 * 所以先跟上次的值比對，resize 過程中值沒變就不寫。
 *
 * @param width - viewport 寬度，一般傳 `window.innerWidth`
 * @returns 是否真的寫入 DOM
 */
export const applyRootFontSize = (width: number) => {
  const [fontSize] = computedFontSize(width)
  const next = `${fontSize}px`

  if (appliedFontSize === next) return false

  document.documentElement.style.fontSize = next
  appliedFontSize = next
  return true
}
