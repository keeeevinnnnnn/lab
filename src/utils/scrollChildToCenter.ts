/**
 * 橫向滾動容器裡第 index 個子元素置中時的 scrollLeft，頭尾顆由瀏覽器夾住滾動範圍。
 * 用在 scrollChildToCenter 與要自己控時長的置中滾動
 * - 以 clientLeft / clientWidth 量可視區，容器自己有邊框內距也準
 */
export const getChildCenterScrollLeft = (
  scroller: HTMLElement,
  index: number,
) => {
  const child = scroller.children[index]
  if (!child) return scroller.scrollLeft
  const childRect = child.getBoundingClientRect()
  const scrollerRect = scroller.getBoundingClientRect()
  /** 子元素中心在滾動座標裡的位置 */
  const childCenter =
    childRect.left -
    scrollerRect.left -
    scroller.clientLeft +
    scroller.scrollLeft +
    childRect.width / 2
  return childCenter - scroller.clientWidth / 2
}

/**
 * 把橫向滾動容器裡第 index 個子元素平滑滾到可視區正中，兩側鄰居能露多少露多少。
 * 用在橫向 tab 列點擊靠入（OkgamesBacLeagueS1 週次 tab、BettingStation 賽事 tab）
 * - 單一公式無分支，不靠鄰居判斷，子元素再少再多行為都一致
 */
export const scrollChildToCenter = (scroller: HTMLElement, index: number) => {
  if (!scroller.children[index]) return
  scroller.scrollTo({
    left: getChildCenterScrollLeft(scroller, index),
    behavior: "smooth",
  })
}
