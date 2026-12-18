import type {
  MysteryBoxConfig,
  MysteryBoxControl,
  MysteryBoxControlGroup,
  MysteryBoxGroup,
} from "./types"
import { cloneDeep, get, set } from "lodash"
import type { CSSProperties } from "react"

/** 場景設計稿尺寸（px） */
export const MYSTERY_BOX_STAGE_WIDTH = 390
export const MYSTERY_BOX_STAGE_HEIGHT = 844
/** 三欄並排的最小視窗寬度（px），跟樣式檔的斷點同值 */
export const MYSTERY_BOX_WIDE_WIDTH = 1200
/** 時間軸畫出來的長度（ms），循環動效在這之後照樣一直播 */
export const MYSTERY_BOX_WINDOW_MS = 8000
/** 場景裡標題閃電與獎金按鈕的數量，算時間軸用 */
export const MYSTERY_BOX_BOLT_COUNT = 5
export const MYSTERY_BOX_PILL_COUNT = 4

/** 所有動效的參數，時間單位 ms、距離單位 px */
export const MYSTERY_BOX_DEFAULT_CONFIG = {
  /** 進場編排，只播一次 */
  intro: {
    /** 標題開始落下 */
    titleAt: 100,
    /** 標題從上方多少 px 落下 */
    titleDrop: 28,
    /** 閃電開始通電 */
    boltAt: 750,
    /** 第一台設備開始浮起 */
    deviceAt: 300,
    /** 浮起順序：上 → 左 → 右 → 下 */
    deviceOrder: [1, 2, 3, 4],
    /** 相鄰設備錯開 */
    deviceStagger: 150,
    /** 設備從下方多少 px 浮起 */
    deviceRise: 48,
    /** 設備開始浮起後多久，盲盒從上方落入 */
    boxAfter: 500,
    /** 盲盒下落距離，3 號盒很小所以減半 */
    boxDrop: 56,
    /** 盲盒下落時長 */
    boxDuration: 550,
    /** 盲盒落到位時，盒底那團光放大的倍數 */
    flareScale: 1.7,
    /** 盲盒開始下落後多久，按鈕長出來 */
    pillAfter: 380,
    /** 播報第一條從右側進入的時刻 */
    tickerAt: 1700,
  },

  /** 燈光氛圍：lo / hi 是最暗與最亮的不透明度，period 是暗到亮的單程時長 */
  lights: {
    /** 所有燈光的整體速度倍率 */
    tempo: 1,
    /** 左右兩道舞台光束 */
    beam: { lo: 0.38, hi: 0.78, period: [2600, 3400] },
    /** 光束以窄的那一端為軸左右搖擺：sway 是單邊角度，period 是左邊那道的單程時長，右邊那道慢 1.39 倍 */
    beamSway: { sway: 7, period: 3100 },
    /** 左上青色斜光 */
    cyan: { lo: 0.26, hi: 0.5, period: [4200] },
    /** 主設備背後的光暈 */
    halo: { lo: 0.62, hi: 1, period: [3000] },
    /** 地平線藍色輝光 */
    glow: { lo: 0.55, hi: 1, period: [3800] },
    /** 各設備裡盲盒下方的光 */
    boxGlow: { lo: 0.45, hi: 1, period: [1900, 2300, 2700] },
    /** 星光：變暗的同時縮小到 scale */
    spark: {
      lo: 0.3,
      hi: 1,
      scale: 0.8,
      period: [1300, 1700, 2100, 1500, 1900],
    },
    /** 標題閃電：大部分時間常亮，每個週期快速暗兩下，dip 是暗下去的不透明度 */
    bolt: { dip: 0.4, period: [3700, 4300, 5100, 4700, 5900] },
  },

  /** 中獎播報 */
  ticker: {
    /** 兩行：top 是相對活動區的位置；phase 是不播進場時，起跑那刻這一行已經走了一趟的幾成 */
    rows: [
      { top: 117, phase: 0.034 },
      { top: 146, phase: 0.144 },
    ],
    /** 每行同時在跑的膠囊數 */
    perRow: 3,
    /** 同一行相鄰膠囊的間距 */
    gap: 30,
    /** 膠囊寬 */
    width: 204,
    /** 移動速度（px / 秒） */
    speed: 42,
    /** 膠囊左緣走到這個 x 開始淡出 */
    fadeFrom: 28,
    /** 再往左走這麼遠完全透明 */
    fadeLength: 92,
    /** 輪播的文案：獎品 & 用戶名 */
    messages: [
      ["彩金20×10", "Okokokk***111"],
      ["彩金50×5", "Mar***208"],
      ["现金₱1,000", "Jun***77"],
      ["彩金10×20", "Lucky***666"],
      ["现金₱3,000", "Ann***915"],
      ["彩金100×2", "Pau***034"],
      ["现金₱50", "Kim***550"],
      ["彩金20×10", "Rey***123"],
    ],
  },

  /** 盲盒抖動的動作本身 */
  shake: {
    /** 單次抖動時長 */
    duration: 620,
    /** 最大旋轉角度（度） */
    angle: 5,
    /** 最大上移距離 */
    rise: 3,
    /** 各姿勢的旋轉佔最大角度的幾成：左右交替、逐次衰減後回正 */
    rotate: [0, -1, 0.8, -0.6, 0.3, 0],
    /** 各姿勢的上移佔最大距離的幾成，負值向上 */
    lift: [0, -1, -0.33, -0.67, 0, 0],
  },

  /** 抖動與掃光的循環節奏 */
  rhythm: {
    /** 抖動順序：橙黃 → 藍 → 紫 → 綠，數字是設備編號 */
    boxOrder: [1, 2, 4, 3],
    /** 四個盒子抖完加休息的一整輪 */
    boxCycle: 4600,
    /** 前一個盒子開始到下一個盒子開始 */
    boxStep: 720,
    /** 不播進場時，進頁面後等多久開始第一輪 */
    boxFirstDelay: 600,
    /** 掃光走一圈的時長 */
    sweepLap: 2230,
    /** 走完一圈後休息多久，0 是一圈接一圈 */
    sweepRest: 1370,
    /** 相鄰按鈕錯開幾個週期 */
    sweepStagger: 0.27,
  },

  /** 掃光高光沿描邊的取樣點數 */
  sweepSteps: 48,
}

/** 四組循環動效一開始都開著 */
export const MYSTERY_BOX_DEFAULT_ENABLED: Record<MysteryBoxGroup, boolean> = {
  lights: true,
  ticker: true,
  boxes: true,
  sweep: true,
}

/** 播放倍率 */
export const MYSTERY_BOX_RATE_OPTIONS: { value: number; label: string }[] = [
  { value: 1, label: "1×" },
  { value: 0.5, label: "0.5×" },
  { value: 0.25, label: "0.25×" },
  { value: 0.1, label: "0.1×" },
]

/** 參數面板：一張卡一組動效，path 是它在參數物件裡的位置 */
// prettier-ignore
export const MYSTERY_BOX_CONTROL_GROUPS: MysteryBoxControlGroup[] = [
  {
    value: "intro",
    title: "进场",
    desc: "标题落下 → 四台设备依次浮起 → 盲盒落入 → 按钮长出 → 播报进场。",
    controls: [
      { label: "设备错开", path: "intro.deviceStagger", min: 0, max: 500, step: 10, unit: "ms" },
      { label: "设备浮起距离", path: "intro.deviceRise", min: 0, max: 120, step: 2, unit: "px" },
      { label: "盲盒下落距离", path: "intro.boxDrop", min: 0, max: 140, step: 2, unit: "px" },
      { label: "盲盒下落时长", path: "intro.boxDuration", min: 200, max: 1200, step: 10, unit: "ms" },
      { label: "标题下落距离", path: "intro.titleDrop", min: 0, max: 100, step: 2, unit: "px" },
    ],
  },
  {
    value: "lights",
    title: "灯光氛围",
    desc: "两道光束左右摇摆；光束、光晕、星光各自明暗呼吸，互不同步。",
    controls: [
      { label: "光束摇摆幅度", path: "lights.beamSway.sway", min: 0, max: 20, step: 0.5, unit: "°" },
      { label: "光束摇摆单程", path: "lights.beamSway.period", min: 800, max: 8000, step: 100, unit: "ms" },
      { label: "整体速度", path: "lights.tempo", min: 0.25, max: 3, step: 0.05, unit: "×" },
    ],
  },
  {
    value: "ticker",
    title: "中奖播报",
    desc: "两行胶囊从右侧进入，匀速向左，到左侧边走边淡出。",
    controls: [
      { label: "移动速度", path: "ticker.speed", min: 10, max: 150, step: 1, unit: "px/s" },
      { label: "相邻间距", path: "ticker.gap", min: 0, max: 150, step: 2, unit: "px" },
      { label: "开始淡出位置", path: "ticker.fadeFrom", min: 0, max: 200, step: 2, unit: "px" },
      { label: "淡出距离", path: "ticker.fadeLength", min: 20, max: 200, step: 2, unit: "px" },
    ],
  },
  {
    value: "boxes",
    title: "盲盒抖动",
    desc: "橙黄 → 蓝 → 紫 → 绿依次抖一下，以盒底为轴，不改大小。",
    controls: [
      { label: "最大角度", path: "shake.angle", min: 0, max: 15, step: 0.5, unit: "°" },
      { label: "上移距离", path: "shake.rise", min: 0, max: 12, step: 0.5, unit: "px" },
      { label: "单次时长", path: "shake.duration", min: 200, max: 1500, step: 10, unit: "ms" },
      { label: "盒子间隔", path: "rhythm.boxStep", min: 200, max: 2000, step: 20, unit: "ms" },
      { label: "一轮周期", path: "rhythm.boxCycle", min: 2000, max: 12000, step: 100, unit: "ms" },
    ],
  },
  {
    value: "sweep",
    title: "按钮描边扫光",
    desc: "高光沿描边顺时针走一圈，四个按钮错开。圈间休息调到 0 就是不间断。",
    controls: [
      { label: "一圈时长", path: "rhythm.sweepLap", min: 600, max: 6000, step: 10, unit: "ms" },
      { label: "圈间休息", path: "rhythm.sweepRest", min: 0, max: 5000, step: 10, unit: "ms" },
      { label: "按钮错开", path: "rhythm.sweepStagger", min: 0, max: 0.5, step: 0.01, unit: "周期" },
    ],
  },
]

/** 面板上所有滑桿 */
export const MYSTERY_BOX_CONTROLS = MYSTERY_BOX_CONTROL_GROUPS.flatMap(
  (group) => group.controls,
)

/** 貼上參數那格的三種提示 */
export const MYSTERY_BOX_PASTE_GUIDE =
  "分享调好的效果：点「复制参数」→ 把文字发给对方 → 对方贴到上面这格。"
export const MYSTERY_BOX_PASTE_EMPTY =
  "没有认到可用的参数。请贴上从「复制参数」得到的整段文字。"

/** 貼上那格下方的提示：還沒貼 → 用法；沒認到 → 提醒；認到 → 套用了幾項 */
export const getMysteryBoxPasteHint = (applied: number | null) => {
  if (applied === null) return MYSTERY_BOX_PASTE_GUIDE
  if (!applied) return MYSTERY_BOX_PASTE_EMPTY
  return `已套用 ${applied} 项，画面已重播。数字变黑的是与默认不同的。`
}

/** 時間軸軌道列高（px），跟樣式檔同值 */
export const MYSTERY_BOX_TIMELINE_ROW_HEIGHT = 28
/** 時間軸刻度：每 2 秒一個數字 */
export const MYSTERY_BOX_TIMELINE_TICKS = Array.from(
  { length: MYSTERY_BOX_WINDOW_MS / 2000 },
  (_, i) => i * 2000,
)
/** 時間軸格線：每 1 秒一條 */
export const MYSTERY_BOX_TIMELINE_GRID = Array.from(
  { length: MYSTERY_BOX_WINDOW_MS / 1000 + 1 },
  (_, i) => i * 1000,
)

/** 毫秒 → 在時間軸上的橫向位置 */
export const getMysteryBoxTimelineLeft = (ms: number) =>
  `${(Math.min(Math.max(ms, 0), MYSTERY_BOX_WINDOW_MS) / MYSTERY_BOX_WINDOW_MS) * 100}%`

/** 滑桿左側已走過的那一段塗黑到哪 */
export const getMysteryBoxFillStyle = (
  value: number,
  control: MysteryBoxControl,
): CSSProperties & { "--fill": string } => ({
  "--fill": `${((value - control.min) / (control.max - control.min)) * 100}%`,
})

/** 單位前面要空一格的 */
const SPACED_UNITS = ["ms", "px/s", "周期"]

/** 讀某根滑桿目前的值 */
export const readMysteryBoxValue = (
  config: MysteryBoxConfig,
  control: MysteryBoxControl,
): number => get(config, control.path)

/** 改某根滑桿的值 → 回傳新的參數物件 */
export const writeMysteryBoxValue = (
  config: MysteryBoxConfig,
  control: MysteryBoxControl,
  value: number,
): MysteryBoxConfig => set(cloneDeep(config), control.path, value)

/** 滑桿右側的讀數：數值 & 單位 */
export const formatMysteryBoxValue = (value: number, unit: string) =>
  `${value}${SPACED_UNITS.includes(unit) ? " " : ""}${unit}`

/**
 * 把目前所有滑桿的值寫成一段文字，一行一個「路徑: 數值」，組與組之間空一行。
 * 用在「复制参数」，貼回貼上那格可以還原（parseMysteryBoxConfigText）
 */
export const formatMysteryBoxConfigText = (config: MysteryBoxConfig) =>
  MYSTERY_BOX_CONTROL_GROUPS.map((group) =>
    group.controls
      .map(
        (control) =>
          `${control.path}: ${readMysteryBoxValue(config, control)}  // ${control.label}（${control.unit}）`,
      )
      .join("\n"),
  ).join("\n\n")

/**
 * 把「复制参数」得到的文字讀回來 → 回傳套用後的參數物件與套用了幾項。
 * 用在貼上參數那格
 * - 只認面板上有滑桿的路徑，認不得的行略過
 * - 數值超出滑桿範圍會夾回範圍內
 */
export const parseMysteryBoxConfigText = (
  config: MysteryBoxConfig,
  text: string,
): { config: MysteryBoxConfig; applied: number } => {
  let next = config
  let applied = 0
  for (const line of text.split("\n")) {
    const match = line.match(/^\s*([\w.]+)\s*[:=]\s*(-?\d+(?:\.\d+)?)/)
    const control = MYSTERY_BOX_CONTROLS.find((c) => c.path === match?.[1])
    if (!match || !control) continue
    const value = Math.min(control.max, Math.max(control.min, Number(match[2])))
    next = writeMysteryBoxValue(next, control, value)
    applied += 1
  }
  return { config: next, applied }
}

/** 手機畫面的縮放比例：三欄時跟著視窗高度，單欄時跟著視窗寬度，最大 1 */
export const getMysteryBoxStageScale = () =>
  window.innerWidth >= MYSTERY_BOX_WIDE_WIDTH
    ? Math.min((window.innerHeight - 64) / MYSTERY_BOX_STAGE_HEIGHT, 1)
    : Math.min((window.innerWidth - 40) / MYSTERY_BOX_STAGE_WIDTH, 1)
