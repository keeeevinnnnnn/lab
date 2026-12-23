/**
 * 樣品頁的主題：
 * dark → 深色
 * light → 淺色
 **/
export type LabTheme = "dark" | "light"

/** 記住主題的 localStorage 鍵 */
const LAB_THEME_KEY = "lab-theme"

/** 上次選的主題，沒選過是深色 */
export const readLabTheme = (): LabTheme =>
  localStorage.getItem(LAB_THEME_KEY) === "light" ? "light" : "dark"

/** 套用主題：寫到 html 的 data-theme（theme.scss 照它換整組變數）並記住 */
export const applyLabTheme = (theme: LabTheme) => {
  document.documentElement.dataset.theme = theme
  localStorage.setItem(LAB_THEME_KEY, theme)
}
