/** 參數面板上的一根滑桿 */
export type PreviewControl = {
  /** 名稱 */
  label: string
  /** 在參數物件裡的位置，例：intro.deviceStagger */
  path: string
  /** 最小值 */
  min: number
  /** 最大值 */
  max: number
  /** 每格 */
  step: number
  /** 單位 */
  unit: string
}

/** 參數面板上的一張卡，進場那張（value 是 intro）沒有開關 */
export type PreviewControlGroup = {
  /** 對應哪一組動效 */
  value: string
  /** 卡片標題 */
  title: string
  /** 一句話說明 */
  desc: string
  /** 這張卡的滑桿 */
  controls: PreviewControl[]
}

/** 時間軸上的一段：起、訖（ms）、畫在第幾條細軌 */
export type PreviewSegment = [start: number, end: number, lane?: number]

/** 時間軸的一條軌道 */
export type PreviewTrack = {
  /** 階段名，有值就在這條軌道上方畫一行分組標題 */
  group?: string
  /** 對應哪一組循環動效，關掉時整條變淡 */
  key?: string
  /** 軌道名 */
  name: string
  /** 曲線說明，時間表逐段列出時用 */
  ease?: string
  /** 一直在播的動效，畫成淺色 */
  soft?: boolean
  /** 在動的區間 */
  segs: PreviewSegment[]
  /** 循環動效在時間表裡的一句話說明 */
  text?: string
}

/** 跟著畫面時刻更新的動作，例：輪播走到第幾趟就換第幾組文案 */
export type PreviewFrameSync<Config> = (ms: number, config: Config) => void

/** 建立動畫時需要的東西 */
export type PreviewBuildContext<Config> = {
  /** 場景根元素 */
  stage: HTMLElement
  /** 目前的參數 */
  config: Config
  /** 這一輪有沒有播進場 */
  withIntro: boolean
  /** 登記一個動畫，並對齊主時鐘 */
  track: (group: string, animation: Animation) => void
}

/** 建立某一組動效的所有動畫；需要跟著時刻更新的，回傳那個動作 */
export type PreviewBuild<Config> = (
  group: string,
  context: PreviewBuildContext<Config>,
) => PreviewFrameSync<Config> | void
