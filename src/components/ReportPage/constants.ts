import type {
  ReportColor,
  ReportLang,
  ReportLevel,
  ReportNoteKind,
  ReportTagKind,
} from "./types"

/** 記住顯示文字的 localStorage 鍵 */
export const REPORT_LANG_KEY = "report-lang"

/** 簡繁切換的兩個選項 */
export const REPORT_LANGS: { value: ReportLang; label: string }[] = [
  { value: "cn", label: "简体" },
  { value: "tw", label: "繁體" },
]

/** 機器簡轉繁轉錯的詞：錯的寫法 → 對的寫法 */
// prettier-ignore
const REPORT_TW_FIXES: [RegExp, string][] = [
  [/臺/g, "台"],
  [/天后/g, "天後"],
  [/幹預/g, "干預"],
  [/隻(能|留)/g, "只$1"],
  [/方里約/g, "方裡約"],
  [/度假村繫/g, "度假村系"],
  [/發布/g, "發佈"],
]

/**
 * 修正機器簡轉繁轉錯的詞。
 * 用在外殼的轉換函數，每段文字轉完再過一次
 */
export const fixReportTwText = (text: string) =>
  REPORT_TW_FIXES.reduce(
    (result, [wrong, right]) => result.replace(wrong, right),
    text,
  )

/**
 * 富文字的記號，切出來的奇數段是記號：
 * [[G1,G15]] → 出處標籤
 * {p} {d} {j} → 披露、推算、判斷標籤
 * {+|文字} {-|文字} → 漲、跌的顏色
 * **文字** → 粗體
 * ==文字== → 重點
 * (→03|文字) → 連到某一頁，頁碼後面可以帶 ?參數
 * `文字` → 等寬字
 * ~~文字~~ → 淡色小字
 * {y} {n} {m} → 有、沒有、部分的記號
 * {dots|2} → 得分圓點，{dots|-} 是沒有資料
 * {step|2/6} → 進度格，六格走到第二格
 * {#|3} → 圓圈編號
 * {solid|文字} {line|文字} {dash|文字} → 實心、細框、虛線框的狀態膠囊
 * \n → 換行
 */
export const REPORT_RICH_PATTERN =
  /(\[\[[^\]]+\]\]|\{[pdjynm]\}|\{(?:[+-]|dots|step|#|solid|line|dash)\|[^}]+\}|\*\*[^*]+\*\*|==[^=]+==|~~[^~]+~~|\(→[^)|]+\|[^)]+\)|`[^`]+`|\n)/

/** 三種小標籤的文字 */
export const REPORT_TAG_LABEL: Record<ReportTagKind, string> = {
  p: "披露",
  d: "推算",
  j: "判断",
}

/** 旁註的名稱與圖示 */
export const REPORT_NOTE: Record<
  ReportNoteKind,
  { label: string; icon: string }
> = {
  key: { label: "要点", icon: "pin" },
  cal: { label: "口径", icon: "scale" },
  warn: { label: "留意", icon: "alert" },
  how: { label: "读法", icon: "eye" },
}

/** 資料色的 CSS 變數 */
export const getReportColor = (color: ReportColor = "blue") =>
  `var(--ui-data-${color})`

/** 數字加千分位並固定小數位，負號用全形的減號 */
export const formatReportNumber = (value: number | null, digits = 2) =>
  value === null
    ? "—"
    : value
        .toLocaleString("en-US", {
          minimumFractionDigits: digits,
          maximumFractionDigits: digits,
        })
        .replace("-", "−")

/** 帶正負號的數字 */
export const formatReportSigned = (value: number, digits = 1) => {
  const text = formatReportNumber(Math.abs(value), digits)
  if (value > 0) return `+${text}`
  if (value < 0) return `−${text}`
  return text
}

/** SWOT 四象限：字母、名稱、說明、圖示，以及是不是有利的那一邊 */
export const REPORT_SWOT_QUADS: {
  key: "S" | "W" | "O" | "T"
  name: string
  sub: string
  icon: string
  isPositive: boolean
}[] = [
  { key: "S", name: "优势", sub: "内部，有利", icon: "plus", isPositive: true },
  {
    key: "W",
    name: "劣势",
    sub: "内部，不利",
    icon: "minus",
    isPositive: false,
  },
  { key: "O", name: "机会", sub: "外部，有利", icon: "up", isPositive: true },
  {
    key: "T",
    name: "威胁",
    sub: "外部，不利",
    icon: "alert",
    isPositive: false,
  },
]

/** 四類對策的小標，順序跟 SWOT 的對策一致 */
export const REPORT_TOWS_LABELS = [
  "SO：用优势抓机会",
  "WO：借机会补短板",
  "ST：用优势挡威胁",
  "WT：收缩与止损",
]

/**
 * 風險矩陣的九格，由上到下是影響高到低，由左到右是可能性低到高。
 * zone → 這一格的嚴重程度，3 最重
 */
export const REPORT_RISK_ZONE: {
  imp: ReportLevel
  lik: ReportLevel
  zone: number
}[] = [
  { imp: "hi", lik: "low", zone: 2 },
  { imp: "hi", lik: "mid", zone: 3 },
  { imp: "hi", lik: "hi", zone: 3 },
  { imp: "mid", lik: "low", zone: 1 },
  { imp: "mid", lik: "mid", zone: 2 },
  { imp: "mid", lik: "hi", zone: 3 },
  { imp: "low", lik: "low", zone: 1 },
  { imp: "low", lik: "mid", zone: 1 },
  { imp: "low", lik: "hi", zone: 2 },
]

/** 線條圖示：24 格、只有描邊，內容是 svg 裡的圖形 */
export const REPORT_ICONS: Record<string, string> = {
  shield: '<path d="M12 3l7 3v5c0 4.6-3 8.3-7 10-4-1.7-7-5.4-7-10V6z"/>',
  law: '<path d="M3 9l9-5 9 5M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 20h18"/>',
  wallet:
    '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 14.5h2"/>',
  corp: '<path d="M4 21V5l8-2v18M12 9l8 2v10M3 21h18M7 8h2M7 12h2M7 16h2M15 14h2M15 17.5h2"/>',
  ban: '<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>',
  heart:
    '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  chart: '<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3"/>',
  down: '<path d="M3 7l6 6 4-4 8 8M21 12v5h-5"/>',
  up: '<path d="M3 17l6-6 4 4 8-8M21 12V7h-5"/>',
  users:
    '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5.2a3.2 3.2 0 0 1 0 5.6M17 14.3c2.3.8 4 3 4 5.7"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  doc: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 13v6H5V6h6"/>',
  scale:
    '<path d="M12 4v16M6 20h12M5 7h14M5 7l-2.5 6a2.8 2.8 0 0 0 5 0zM19 7l-2.5 6a2.8 2.8 0 0 0 5 0z"/>',
  mega: '<path d="M4 10v4h3l8 4V6l-8 4zM18 9.5a3.5 3.5 0 0 1 0 5M8 14l1 5h2.5"/>',
  id: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16c.5-1.6 1.6-2.4 3-2.4s2.5.8 3 2.4M14 10h4.5M14 13.5h4.5"/>',
  coins:
    '<ellipse cx="9" cy="7" rx="5.5" ry="2.5"/><path d="M3.5 7v5c0 1.4 2.5 2.5 5.5 2.5M3.5 12v5c0 1.4 2.5 2.5 5.5 2.5 1 0 2-.1 2.8-.4"/><ellipse cx="15.5" cy="14" rx="5" ry="2.3"/><path d="M10.5 14v4c0 1.3 2.2 2.3 5 2.3s5-1 5-2.3v-4"/>',
  plug: '<path d="M9 3v5M15 3v5M6.5 8h11v3a5.5 5.5 0 0 1-11 0zM12 16.5V21"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 16.5l9 5 9-5"/>',
  target:
    '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  alert: '<path d="M12 4l9.5 16h-19zM12 10v4.5M12 17.3v.2"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  phone:
    '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M10.5 18h3"/>',
  trophy:
    '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1.5 4.5 3.5 4.8M17 6h3c0 3-1.5 4.5-3.5 4.8M12 14v4M8.5 20h7"/>',
  compass:
    '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  flag: '<path d="M5 21V4M5 5h11l-2 3.5 2 3.5H5"/>',
  globe:
    '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.8 2.6 14.2 0 17M12 3.5c-2.6 2.8-2.6 14.2 0 17"/>',
  gift: '<rect x="4" y="10" width="16" height="10" rx="1"/><path d="M3 7h18v3H3zM12 7v13M12 7c-1.5-3.5-5-3.5-5-1.5S10 7 12 7zM12 7c1.5-3.5 5-3.5 5-1.5S14 7 12 7z"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.5M4 12h.5M4 18h.5"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>',
  split:
    '<path d="M4 12h6M10 12c3 0 3-6 7-6h3M10 12c3 0 3 6 7 6h3M17.5 3.5L20 6l-2.5 2.5M17.5 15.5L20 18l-2.5 2.5"/>',
  book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11"/>',
  pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  bolt: '<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>',
  door: '<path d="M6 21V4h9v17M4 21h16M15 6l3 1v14M12 12.5v.5"/>',
  swap: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
}
