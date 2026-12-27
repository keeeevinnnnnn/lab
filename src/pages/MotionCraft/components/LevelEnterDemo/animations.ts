import { getPageParts, type PageParts } from "./parts"

/** 進場用的長尾減速曲線 */
const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)"

/** 假的載入畫面停多久（ms） */
const LOAD_HOLD_MS = 260
/** 假的載入畫面淡掉的時長（ms） */
const LOAD_FADE_MS = 140
/** 載入畫面開始淡掉的那一刻就是進場的起點 */
const ENTER_AT = LOAD_HOLD_MS

/** 載入畫面開始淡掉後多久，金幣才從主視覺的金幣上長出來（ms） */
const COIN_LAG_MS = 200
/** 金幣長出來的時長（ms） */
const COIN_GROW_MS = 120
/** 金幣從主視覺掉進錢堆的時長（ms） */
const COIN_FALL_MS = 520
/** 掉落的加速程度：走過的比例 = 時間比例的幾次方 */
const COIN_FALL_POWER = 1.7
/** 掉落路徑切成幾段關鍵影格 */
const COIN_FALL_STEPS = 10
/** 金幣落地後多久淡完（ms） */
const COIN_FADE_MS = 90
/** 金幣到之前，錢堆先用多淡的樣子佔著位置 */
const PILE_WAIT_OPACITY = 0.6
/** 錢堆被點亮後彈多久（ms） */
const PILE_LIGHT_MS = 220
/** 卡片被金幣砸到，往下讓一下再回來的時長（ms） */
const CARD_DIP_MS = 240

/** 金幣長出來的時刻 */
const GROW_AT = ENTER_AT + COIN_LAG_MS
/** 金幣開始往下掉的時刻 */
const FALL_AT = GROW_AT + COIN_GROW_MS
/** 金幣落地的時刻 */
const LAND_AT = FALL_AT + COIN_FALL_MS

/** 假的載入畫面：停一下再淡掉 */
const playLoading = (page: PageParts) =>
  page.loading.animate(
    [
      { opacity: 1 },
      { opacity: 1, offset: LOAD_HOLD_MS / (LOAD_HOLD_MS + LOAD_FADE_MS) },
      { opacity: 0 },
    ],
    { duration: LOAD_HOLD_MS + LOAD_FADE_MS },
  )

/** 主視覺以下整塊一次到位，馬上能讀 */
const playBelow = (page: PageParts) => [
  page.below.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration: 200,
    delay: ENTER_AT,
    easing: "linear",
    fill: "backwards",
  }),
  page.below.animate([{ transform: "scale(0.985)" }, { transform: "none" }], {
    duration: 420,
    delay: ENTER_AT,
    easing: EASE_OUT,
    fill: "backwards",
  }),
]

/**
 * 金幣從主視覺的金幣上長出來，一路加速往下掉，不回彈。
 * 掉的途中轉一圈，落地時正面朝上，接著很快淡掉
 */
const playCoin = (page: PageParts, pile: { x: number; y: number }) => {
  const size = page.fly.offsetWidth
  const { bannerCoin } = page
  /** 起點：疊在主視覺的金幣上 */
  const from = {
    x: bannerCoin.x + (bannerCoin.w - size) / 2,
    y: bannerCoin.y + (bannerCoin.h - size) / 2,
  }
  /** 終點：錢堆的底邊中點 */
  const to = { x: pile.x - size / 2, y: pile.y - size }
  const total = LAND_AT + COIN_FADE_MS

  return [
    page.fly.animate(
      [
        { opacity: 0 },
        { opacity: 0, offset: GROW_AT / total },
        { opacity: 1, offset: (GROW_AT + 60) / total },
        { opacity: 1, offset: LAND_AT / total },
        { opacity: 0 },
      ],
      { duration: total },
    ),
    page.fly.animate(
      Array.from({ length: COIN_FALL_STEPS + 1 }, (_, step) => {
        const passed = (step / COIN_FALL_STEPS) ** COIN_FALL_POWER
        const x = from.x + (to.x - from.x) * passed
        const y = from.y + (to.y - from.y) * passed
        return { transform: `translate(${x}px, ${y}px)` }
      }),
      { duration: COIN_FALL_MS, delay: FALL_AT, fill: "both" },
    ),
    page.flyDrop.animate([{ transform: "scale(0.6)" }, { transform: "none" }], {
      duration: COIN_GROW_MS,
      delay: GROW_AT,
      easing: EASE_OUT,
      fill: "backwards",
    }),
    page.flyFace.animate(
      [{ transform: "rotate(0)" }, { transform: "rotate(360deg)" }],
      { duration: COIN_FALL_MS, delay: FALL_AT, fill: "both" },
    ),
  ]
}

/** 金幣落進來的那一刻：卡片往下讓一下，淡淡佔著位置的錢堆亮起來彈一下 */
const playLand = (card: NonNullable<PageParts["firstCard"]>) => {
  const total = LAND_AT + PILE_LIGHT_MS
  const start = LAND_AT / total

  return [
    card.body.animate(
      [
        { transform: "none", easing: "ease-out" },
        { transform: "translateY(4px)", offset: 0.35, easing: "ease-out" },
        { transform: "none" },
      ],
      { duration: CARD_DIP_MS, delay: LAND_AT },
    ),
    card.pile.animate(
      [
        { opacity: PILE_WAIT_OPACITY, transform: "none" },
        {
          opacity: PILE_WAIT_OPACITY,
          transform: "none",
          offset: start,
          easing: "ease-out",
        },
        {
          opacity: 1,
          transform: "scale(1.2)",
          offset: start + (1 - start) * 0.4,
          easing: "ease-out",
        },
        { opacity: 1, transform: "none" },
      ],
      { duration: total },
    ),
  ]
}

/**
 * 整頁從頭播一次進場，回傳收掉這一次播放的函數。
 * 用在活動頁整頁進場卡（LevelEnterDemo）
 * - 先播一段假的載入畫面，淡掉的那一刻才是進場的起點
 * - 整頁一次到位後，金幣從主視覺掉進第一張等級卡，變成錢堆
 * - 第一張卡不在第一屏裡就不掉金幣；捲下去的卡不另外演
 * - 系統開了減少動態就不播，整頁直接出現
 */
export const playLevelEnter = (phone: HTMLElement): (() => void) => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return () => {}
  }
  const page = getPageParts(phone)
  if (!page) return () => {}

  const { firstCard } = page
  const intro = [playLoading(page), ...playBelow(page)]
  if (firstCard) {
    const { x, y, w, h } = firstCard.pileBox
    intro.push(
      ...playCoin(page, { x: x + w / 2, y: y + h }),
      ...playLand(firstCard),
    )
  }
  return () => intro.forEach((animation) => animation.cancel())
}
