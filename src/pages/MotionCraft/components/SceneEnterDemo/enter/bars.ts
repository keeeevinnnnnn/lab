import type { ScenePlay } from "./fold"

/** 第一屏的進度條：補滿後多久開始長、下一條晚多久、長多久（ms） */
const BAR = { at: 640, lag: 90, lasts: 620 }
/** 開始長之後多久看起來已經到了（ms），曲線最後那一段幾乎不動 */
const HIT_MS = 520
/** 帶頭的光：多久亮起來、到了之後多久淡掉（ms）、滿的淡掉時脹到幾倍 */
const SPARK = { inMs: 90, outMs: 240, burst: 1.9 }
/** 滿的撞到底撐一下：多高、多久（ms） */
const PULSE = { tall: 1.45, lasts: 280 }
/** 滿的掃過一道光：多久（ms） */
const SHINE_MS = 340
/** 一張任務卡露出幾成高才算看得到 */
const SEEN = 0.45

/** 進度條長出來的曲線 */
const BAR_EASE = "cubic-bezier(0.33, 0, 0.2, 1)"
/** 光掃過去的曲線：中間快、兩頭慢 */
const SHINE_EASE = "cubic-bezier(0.4, 0, 0.4, 1)"

/** 從左邊外面滑到定位，外框會裁掉露在外面的 */
const GROW: Keyframe[] = [
  { transform: "translateX(-100%)" },
  { transform: "none" },
]

/** 給開發看的規則：任務卡的進度條怎麼長出來 */
export const SCENE_BAR_RULE = `- 第一屏的：${BAR.at} 開始，從左邊長到現在的進度，${BAR.lasts} 長完（${BAR_EASE}）；下一條晚 ${BAR.lag}
- 往下捲才看到的：任務卡露出 ${SEEN * 100}% 時才長，一張卡只長一次，捲回來不重播；一次露出好幾張，由上往下一條晚 ${BAR.lag}
- 帶頭的光：貼著進度條的最前面一起走，${SPARK.inMs} 亮起來；長了 ${HIT_MS} 後到位，${SPARK.outMs} 淡掉
- 滿的多三件事，都從到位那一刻開始：帶頭的光脹到 ${SPARK.burst} 倍再散掉；整條撐高到 ${PULSE.tall} 倍再回來，${PULSE.lasts}；一道光從左掃到右，${SHINE_MS}（${SHINE_EASE}）
- 卡片與數字都不動
- 用位移做，外框裁掉多的；不要改寬度，斜紋會跟著變形
- 帶頭的光用漸層畫，不要用模糊；它要放在裁切的外框外面，才照得到上下`

/** 一條進度條 & 它在哪張任務卡 */
type SceneBar = { bar: HTMLElement; card: HTMLElement }

/** 任務卡的進度條，分成一進來就看得到的 & 要往下捲的；要在頁面開始攤之前量 */
export const findSceneBars = (phone: HTMLElement) => {
  const base = phone.getBoundingClientRect()
  const bars = [
    ...phone.querySelectorAll<HTMLElement>(".scenePhone-bar"),
  ].flatMap((bar): SceneBar[] => {
    const card = bar.closest("li")
    return card ? [{ bar, card }] : []
  })
  const isFirst = ({ card }: SceneBar) => {
    const { top, height } = card.getBoundingClientRect()
    return top + height * SEEN < base.bottom
  }
  return {
    first: bars.filter(isFirst),
    rest: bars.filter((item) => !isFirst(item)),
  }
}

/** 一條進度條長出來的整段，at 是開始長的時刻（ms）：光帶著往前長 → 沒滿的光淡掉；滿的撐一下、掃過一道光 */
const growBar = (bar: HTMLElement, at: number, play: ScenePlay) => {
  const isFull = Number(bar.style.getPropertyValue("--progress")) >= 1
  const hitAt = at + HIT_MS
  const sparkMs = HIT_MS + SPARK.outMs
  const find = (selector: string) => [
    ...bar.querySelectorAll<HTMLElement>(selector),
  ]
  play(find(".scenePhone-fill, .scenePhone-runner"), GROW, {
    duration: BAR.lasts,
    delay: at,
    easing: BAR_EASE,
    fill: "backwards",
  })
  play(
    find(".scenePhone-spark"),
    [
      { opacity: 0, transform: "scale(0.6)" },
      { opacity: 1, transform: "none", offset: SPARK.inMs / sparkMs },
      {
        opacity: 1,
        transform: "none",
        offset: HIT_MS / sparkMs,
        easing: "ease-out",
      },
      { opacity: 0, transform: `scale(${isFull ? SPARK.burst : 0.6})` },
    ],
    { duration: sparkMs, delay: at },
  )
  if (!isFull) return
  play(
    find(".scenePhone-track"),
    [
      { transform: "none", easing: "ease-out" },
      {
        transform: `scaleY(${PULSE.tall})`,
        offset: 0.3,
        easing: "ease-in-out",
      },
      { transform: "none" },
    ],
    { duration: PULSE.lasts, delay: hitAt },
  )
  play(
    find(".scenePhone-barShine"),
    [{ transform: "translateX(-100%)" }, { transform: "translateX(400%)" }],
    { duration: SHINE_MS, delay: hitAt, easing: SHINE_EASE },
  )
}

/** 第一屏的進度條一條接一條長出來 */
export const playFirstBars = (
  bars: SceneBar[],
  fullAt: number,
  play: ScenePlay,
) =>
  bars.forEach(({ bar }, index) =>
    growBar(bar, fullAt + BAR.at + BAR.lag * index, play),
  )

/**
 * 第一屏以下的進度條先收著，捲到看得見才長出來。
 * watch → 開始看捲到哪；頁面攤好之前卡片還疊在一起，不能先看
 * stop → 收掉，全部停在現在的進度
 */
export const holdRestBars = (scroller: Element, bars: SceneBar[]) => {
  const items = bars.map(({ bar, card }) => {
    const animations: Animation[] = []
    growBar(bar, 0, (elements, frames, timing) =>
      elements.forEach((element) => {
        const animation = element.animate(frames, timing)
        animation.pause()
        animations.push(animation)
      }),
    )
    return { card, animations }
  })
  const observer = new IntersectionObserver(
    (entries) =>
      entries
        .filter(({ isIntersecting }) => isIntersecting)
        .forEach(({ target }, index) => {
          observer.unobserve(target)
          items
            .find(({ card }) => card === target)
            ?.animations.forEach((animation) => {
              // 一次露出好幾張，由上往下一條晚一點
              animation.currentTime = -BAR.lag * index
              animation.play()
            })
        }),
    { root: scroller, threshold: SEEN },
  )
  return {
    watch: () => items.forEach(({ card }) => observer.observe(card)),
    stop: () => {
      observer.disconnect()
      items.forEach(({ animations }) =>
        animations.forEach((animation) => animation.cancel()),
      )
    },
  }
}
