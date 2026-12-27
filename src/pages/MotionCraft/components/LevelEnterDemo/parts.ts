/** 一塊東西在整頁裡的位置與大小（px，沒算展示區放大） */
type Box = { x: number; y: number; w: number; h: number }

/** 整頁要動的部位，與開播前量好的位置 */
export type PageParts = {
  /** 假的載入畫面 */
  loading: HTMLElement
  /** 主視覺以下的整塊 */
  below: HTMLElement
  /** 飛的金幣：位置、大小、幣面三層 */
  fly: HTMLElement
  flyDrop: HTMLElement
  flyFace: HTMLElement
  /** 主視覺上的金幣，金幣從這裡出發 */
  bannerCoin: Box
  /** 第一張等級卡：卡面、錢堆、錢堆的位置；不在第一屏裡就沒有 */
  firstCard: { body: HTMLElement; pile: HTMLElement; pileBox: Box } | null
}

/** 第一張卡至少露出多高才算在第一屏裡（px） */
const FIRST_CARD_MIN_VISIBLE = 16

/** 依部位名稱取元素，少一個就整組不要 */
const pickParts = (root: ParentNode, names: string[]) => {
  const list = names.map((name) =>
    root.querySelector<HTMLElement>(`.levelEnterDemo-${name}`),
  )
  return list.every((el): el is HTMLElement => !!el) ? list : null
}

/** 量一塊東西在整頁裡的位置；展示區被等比放大時換回沒放大的尺寸 */
const getBox = (el: HTMLElement, content: HTMLElement): Box => {
  const base = content.getBoundingClientRect()
  const rect = el.getBoundingClientRect()
  const scale = base.width / content.offsetWidth || 1
  return {
    x: (rect.left - base.left) / scale,
    y: (rect.top - base.top) / scale,
    w: rect.width / scale,
    h: rect.height / scale,
  }
}

/**
 * 取出整頁要動的部位並量好位置；先捲回頂端再量。
 * 只被 playLevelEnter 呼叫
 */
export const getPageParts = (phone: HTMLElement): PageParts | null => {
  const page = pickParts(phone, [
    "scroller",
    "content",
    "loading",
    "below",
    "bannerCoin",
    "fly",
    "flyDrop",
    "flyFace",
  ])
  if (!page) return null
  const [scroller, content, loading, below, bannerCoin, fly, flyDrop, flyFace] =
    page
  scroller.scrollTop = 0

  const card = phone.querySelector<HTMLElement>(".levelEnterDemo-card")
  const cardParts = card && pickParts(card, ["cardBody", "pile"])
  const isCardVisible =
    !!card &&
    getBox(card, content).y + FIRST_CARD_MIN_VISIBLE < scroller.clientHeight

  return {
    loading,
    below,
    fly,
    flyDrop,
    flyFace,
    bannerCoin: getBox(bannerCoin, content),
    firstCard:
      cardParts && isCardVisible
        ? {
            body: cardParts[0],
            pile: cardParts[1],
            pileBox: getBox(cardParts[1], content),
          }
        : null,
  }
}
