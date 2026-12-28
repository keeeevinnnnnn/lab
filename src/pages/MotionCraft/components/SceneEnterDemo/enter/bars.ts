import type { ScenePlay } from "./fold"

/** 第一屏的進度條：補滿後多久開始長、下一條晚多久、長多久（ms） */
const BAR = { at: 980, lag: 90, lasts: 620 }
/** 一張任務卡露出幾成高才算看得到 */
const SEEN = 0.45
/** 進度條長出來的曲線 */
const BAR_EASE = "cubic-bezier(0.33, 0, 0.2, 1)"
/** 從左邊外面滑到定位，外框會裁掉露在外面的 */
const GROW: Keyframe[] = [
  { transform: "translateX(-100%)" },
  { transform: "none" },
]

/** 給開發看的規則：任務卡的進度條怎麼長出來 */
export const SCENE_BAR_RULE = `- 第一屏的：${BAR.at} 開始，從左邊長到現在的進度，${BAR.lasts} 長完（${BAR_EASE}）；下一條晚 ${BAR.lag}
- 往下捲才看到的：任務卡露出 ${SEEN * 100}% 時才長，一張卡只長一次，捲回來不重播
- 已經滿的不長；卡片與數字都不動
- 用位移做，外框裁掉多的；不要改寬度，斜紋會跟著變形`

/** 會長的進度條，分成一進來就看得到的 & 要往下捲的；要在頁面開始攤之前量 */
export const findSceneBars = (phone: HTMLElement) => {
  const base = phone.getBoundingClientRect()
  const bars = [...phone.querySelectorAll<HTMLElement>(".scenePhone-fill")]
    .filter((bar) => Number(bar.style.getPropertyValue("--progress")) < 1)
    .flatMap((bar) => {
      const card = bar.closest("li")
      return card ? [{ bar, card }] : []
    })
  const isFirst = ({ card }: (typeof bars)[number]) => {
    const { top, height } = card.getBoundingClientRect()
    return top + height * SEEN < base.bottom
  }
  return {
    first: bars.filter(isFirst),
    rest: bars.filter((item) => !isFirst(item)),
  }
}

/** 第一屏的進度條一條接一條長出來 */
export const playFirstBars = (
  bars: HTMLElement[],
  fullAt: number,
  play: ScenePlay,
) =>
  bars.forEach((bar, index) =>
    play([bar], GROW, {
      duration: BAR.lasts,
      delay: fullAt + BAR.at + BAR.lag * index,
      easing: BAR_EASE,
      fill: "backwards",
    }),
  )

/**
 * 第一屏以下的進度條先收著，捲到看得見才長出來。
 * watch → 開始看捲到哪；頁面攤好之前卡片還疊在一起，不能先看
 * stop → 收掉，全部停在現在的進度
 */
export const holdRestBars = (
  scroller: Element,
  bars: ReturnType<typeof findSceneBars>["rest"],
) => {
  const items = bars.map(({ bar, card }) => {
    const grow = bar.animate(GROW, {
      duration: BAR.lasts,
      easing: BAR_EASE,
      fill: "backwards",
    })
    grow.pause()
    return { card, grow }
  })
  const observer = new IntersectionObserver(
    (entries) =>
      entries
        .filter(({ isIntersecting }) => isIntersecting)
        .forEach(({ target }) => {
          observer.unobserve(target)
          items.find(({ card }) => card === target)?.grow.play()
        }),
    { root: scroller, threshold: SEEN },
  )
  return {
    watch: () => items.forEach(({ card }) => observer.observe(card)),
    stop: () => {
      observer.disconnect()
      items.forEach(({ grow }) => grow.cancel())
    },
  }
}
