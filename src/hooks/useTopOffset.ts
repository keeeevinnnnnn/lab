/**
 * 彈窗垂直置中要往下推多少。
 * 這個專案沒有外層 iframe，H5 與 PC 都靠 CSS 置中，固定回傳 0。
 * 保留這個 hook 是為了彈窗寫法跟 webview-pages 一致，那邊 PC 要依主站回報的可視區算偏移。
 *
 * @param _modalHeight 彈窗高度（px）
 */
const useTopOffset = (_modalHeight: number) => 0

export default useTopOffset
