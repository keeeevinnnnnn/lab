import type { TargetAndTransition } from "framer-motion"

/** 領取鈕滑過微放大 */
export const CLAIM_COIN_BTN_HOVER: TargetAndTransition = {
  scale: 1.04,
  transition: { duration: 0.2, ease: "easeOut" },
}

/** 兩頭各往中間移多少會剛好收成一顆圓，佔按鈕圖寬的比例：(看得到的寬 − 高) ÷ 2 ÷ 圖寬 */
const CLOSE_SHIFT = "32.1%"

/** 兩頭收成圓要多久（ms） */
const CLOSE_MS = 175
/** 按下後多久開始翻面（ms） */
const FLIP_AT = 160
/** 圓翻成金幣要多久（ms） */
const FLIP_MS = 290
/** 翻成金幣後停多久（ms） */
const HOLD_MS = 70
/** 離開前往下壓多久（ms） */
const DIP_MS = 95
/** 往上跳走多久（ms） */
const LEAP_MS = 260
/** 兩頭往外打開要多久（ms） */
const OPEN_MS = 280
/** 沒領到時，金幣翻回圓要多久（ms） */
const BACK_MS = 240
/** 等待時，從停著到轉起來多久（ms） */
const SPIN_START_MS = 450
/** 等待時，轉一圈多久（ms） */
const SPIN_LOOP_MS = 900
/** 減少動態時，淡入或淡出一次多久（ms） */
const STILL_MS = 100
/** 側邊的出現與消失切成幾格 */
const EDGE_STEPS = 36

/** 收合：越收越快 */
const EASE_CLOSE = "cubic-bezier(0.5, 0, 0.8, 0.7)"
/** 打開：先快後慢 */
const EASE_OPEN = "cubic-bezier(0.22, 1, 0.36, 1)"
/** 翻面：側面很快帶過，金幣那一面慢慢轉正 */
const EASE_FLIP = "cubic-bezier(0.3, 0.45, 0.35, 1)"
/** 開始轉：等加速到等待時的轉速 */
const EASE_SPIN_START = "cubic-bezier(0.3333, 0, 0.6667, 0.3333)"
/** 停下來：從等待時的轉速慢到停 */
const EASE_SPIN_STOP = "cubic-bezier(0.35, 0.25, 0.35, 1)"

/** 金幣停在半空的位置與大小 */
const HOVER = "translateY(-25%) scale(1.12)"
/** 還沒彈起來的位置與大小 */
const GROUND = "translateY(0%) scale(1)"

const SHOW_FRAMES: Keyframe[] = [{ opacity: 0 }, { opacity: 1 }]
const HIDE_FRAMES: Keyframe[] = [{ opacity: 1 }, { opacity: 0 }]

/** 圓往上彈：先大一點再收回 */
const RISE_FRAMES: Keyframe[] = [
  { transform: GROUND, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" },
  {
    transform: "translateY(-30%) scale(1.22)",
    offset: 0.62,
    easing: "cubic-bezier(0.4, 0, 0.4, 1)",
  },
  { transform: HOVER },
]

/** 金幣離開：往下壓扁一點 → 往上跳走 */
const LEAVE_FRAMES: Keyframe[] = [
  {
    transform: "translateY(-25%) scale(1.12, 1.12)",
    easing: "cubic-bezier(0.3, 0, 0.4, 1)",
  },
  {
    transform: "translateY(-3%) scale(1.22, 0.98)",
    offset: DIP_MS / (DIP_MS + LEAP_MS),
    easing: "cubic-bezier(0.3, 0.35, 0.3, 1)",
  },
  { transform: "translateY(-150%) scale(1.08, 1.12)" },
]

/** 從第幾度轉到第幾度：0 是按鈕那一面，180 是金幣那一面 */
const getTurnFrames = (from: number, to: number): Keyframe[] =>
  [from, to].map((angle) => ({
    transform: `perspective(420px) rotateY(${angle}deg)`,
  }))

/** 側邊只在快要側過來時出現：正面時留著，瀏覽器會沿著它把金幣切成兩半，中間露出一條細線 */
const getEdgeFrames = (from: number, to: number): Keyframe[] =>
  Array.from({ length: EDGE_STEPS + 1 }, (_, step) => {
    const angle = from + ((to - from) * step) / EDGE_STEPS
    return {
      opacity: Math.abs(Math.sin((angle * Math.PI) / 180)) > 0.8 ? 1 : 0,
    }
  })

/** 等待時轉了多久 → 停到最近的正面要怎麼轉：才剛起步就退回去，其餘往前轉 */
const getSpinStop = (ms: number) => {
  const from =
    ms < SPIN_START_MS
      ? 180 + 90 * (ms / SPIN_START_MS) ** 2
      : 270 + ((ms - SPIN_START_MS) / SPIN_LOOP_MS) * 360
  const front = from - (from % 180)
  const to = ms < SPIN_START_MS / 2 ? front : front + 180
  return { from, to, duration: Math.max(90, Math.abs(to - from) * 1.5) }
}

type ClaimCoinOptions = {
  /** 任務卡 */
  card: HTMLElement
  /** 播放速度 */
  rate: number
}

/**
 * 領取鈕變金幣，一按下去就開始播。
 * finish → 告訴它有沒有領到，播完剩下的；中途被停掉回 false
 * stop → 停掉，回到沒按過的樣子
 */
export const startClaimCoin = ({ card, rate }: ClaimCoinOptions) => {
  /** 系統要求減少動態 */
  const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  /** 這一次播的所有動畫 */
  const running: Animation[] = []
  /** 停掉了沒 */
  let isStopped = false
  /** 知道有沒有領到了沒 */
  let isReplied = false
  /** 等待時一直轉的動畫，還沒開始轉就是空的 */
  let spinning: Animation[] = []

  /** 讓某個元素照影格動 */
  const move = (
    name: string,
    frames: Keyframe[],
    timing: KeyframeAnimationOptions,
  ) => {
    const animations = Array.from(
      card.querySelectorAll(`.taskCard-${name}`),
      (element) => element.animate(frames, { fill: "both", ...timing }),
    )
    animations.forEach((animation) => (animation.playbackRate = rate))
    running.push(...animations)
    return animations[0]
  }

  /** 按鈕的兩頭：close 往中間收，open 往外打開 */
  const slide = (
    name: string,
    way: "close" | "open",
    timing: KeyframeAnimationOptions,
  ) =>
    [
      { side: "left", shift: CLOSE_SHIFT },
      { side: "right", shift: `-${CLOSE_SHIFT}` },
    ].map(({ side, shift }) => {
      const frames = [
        { transform: "none" },
        { transform: `translateX(${shift})` },
      ]
      return move(
        `${name} .taskCard-half--${side} i`,
        way === "close" ? frames : frames.reverse(),
        timing,
      )
    })[0]

  /** 從第幾度轉到第幾度，側邊跟著出現與消失 */
  const turn = (from: number, to: number, timing: KeyframeAnimationOptions) => [
    move("spin", getTurnFrames(from, to), timing),
    move("edge", getEdgeFrames(from, to), timing),
  ]

  /** 按下去 → 從按鈕當下的樣子收成圓 → 翻成金幣 */
  const turnToCoin = () => {
    const button = card.querySelector(".taskCard-btn")
    const from = button ? getComputedStyle(button).transform : "none"
    slide("ball--front", "close", { duration: CLOSE_MS, easing: EASE_CLOSE })
    move("morph", [{ transform: from }, { transform: "none" }], {
      duration: CLOSE_MS,
    })
    move("rim", SHOW_FRAMES, { delay: FLIP_AT, duration: 1 })
    move("shadow", SHOW_FRAMES, { delay: FLIP_AT, duration: FLIP_MS })
    move("lift", RISE_FRAMES, { delay: FLIP_AT, duration: FLIP_MS })
    return turn(0, 180, {
      delay: FLIP_AT,
      duration: FLIP_MS,
      easing: EASE_FLIP,
    })[0]
  }

  /** 還不知道結果 → 一直轉，兩面都換成金幣 */
  const startSpin = () => {
    move("ball--front", HIDE_FRAMES, { duration: 1 })
    move("face--front", SHOW_FRAMES, { duration: 1 })
    turn(180, 270, { duration: SPIN_START_MS, easing: EASE_SPIN_START })
    spinning = turn(270, 630, {
      delay: SPIN_START_MS,
      duration: SPIN_LOOP_MS,
      iterations: Infinity,
      fill: "none",
    })
  }

  /** 停到正面 → 回傳多久之後停好 */
  const stopSpin = () => {
    if (!spinning.length) return HOLD_MS
    const { from, to, duration } = getSpinStop(Number(spinning[0].currentTime))
    turn(from, to, { duration, easing: EASE_SPIN_STOP })
    spinning.forEach((animation) => animation.cancel())
    return duration
  }

  /** 領到 → 金幣跳走，原位打開已領的按鈕 */
  const leave = (delay: number) => {
    const leapAt = delay + DIP_MS
    move("lift", LEAVE_FRAMES, { delay, duration: DIP_MS + LEAP_MS })
    move("shadow", HIDE_FRAMES, { delay: leapAt, duration: DIP_MS })
    move("morph", HIDE_FRAMES, {
      delay: leapAt + LEAP_MS / 2,
      duration: LEAP_MS / 2,
    })
    move("opened", SHOW_FRAMES, { delay: leapAt - 10, duration: 1 })
    slide("opened", "open", {
      delay: leapAt + 25,
      duration: OPEN_MS,
      easing: EASE_OPEN,
    })
    return move("shade", SHOW_FRAMES, {
      delay: leapAt + 60,
      duration: 300,
      easing: "ease-out",
    })
  }

  /** 沒領到 → 翻回圓，打開成原本的按鈕 */
  const turnBack = (delay: number) => {
    const timing = { delay, duration: BACK_MS, easing: "ease-in-out" }
    move("face--front", HIDE_FRAMES, { delay, duration: 1 })
    move("ball--front", SHOW_FRAMES, { delay, duration: 1 })
    // 只留住結束的樣子：開始前還在停下來，不能先擺成這一段的第一格
    turn(180, 0, { ...timing, fill: "forwards" })
    move("lift", [{ transform: HOVER }, { transform: GROUND }], timing)
    move("shadow", HIDE_FRAMES, timing)
    move("rim", HIDE_FRAMES, { delay: delay + BACK_MS, duration: 1 })
    return slide("ball--front", "open", {
      delay: delay + BACK_MS - 25,
      duration: OPEN_MS,
      easing: EASE_OPEN,
    })
  }

  /** 減少動態：等待時按鈕變淡 → 領到就先淡掉再換成已領的，沒領到就恢復 */
  const fade = (from: number, to: number) =>
    move("morph", [{ opacity: from }, { opacity: to }], { duration: STILL_MS })
  const swap = (isClaimed: boolean) => {
    if (!isClaimed) return fade(0.5, 1)
    fade(0.5, 0)
    const timing = { delay: STILL_MS, duration: STILL_MS }
    move("opened", SHOW_FRAMES, timing)
    return move("shade", SHOW_FRAMES, timing)
  }

  /** 開頭那一段播完；還不知道結果就轉起來 */
  const opening = (isStill ? fade(1, 0.5) : turnToCoin()).finished.then(
    () => {
      if (!isReplied && !isStill) startSpin()
    },
    () => undefined,
  )

  const finish = async (isClaimed: boolean) => {
    isReplied = true
    await opening
    if (isStopped) return false
    const last = isStill
      ? swap(isClaimed)
      : (isClaimed ? leave : turnBack)(stopSpin())
    return last.finished.then(
      () => true,
      () => false,
    )
  }

  const stop = () => {
    isStopped = true
    running.forEach((animation) => animation.cancel())
  }

  return { finish, stop }
}
