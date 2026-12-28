import type { TrackKey } from "../../../tracks"

/** 一個東西怎麼動，時刻從這一次開始算起（進頁面，或點了分類）；沒寫到的就是不動 */
export type GameItemMotion = {
  /** 透明度 */
  opacity?: TrackKey[]
  /** 左右位移（px），往右是正的 */
  x?: TrackKey[]
  /** 上下位移（px），往上是負的 */
  y?: TrackKey[]
  /** 大小 */
  scale?: TrackKey[]
  /** 左右翻面的角度，0 是正對著，轉超過 90 度就看不到 */
  turn?: TrackKey[]
}

/** 一款遊戲怎麼動 */
export type GameMotion = {
  /** 整張 */
  card?: GameItemMotion
  /** 封面框 & 徽章，黏在同一面 */
  side?: GameItemMotion
  /** 封面框，封面超出去的部分看不到 */
  window?: GameItemMotion
  /** 封面框裡墊在封面底下的底板，沒寫到就是看不到 */
  plate?: GameItemMotion
  /** 封面 */
  cover?: GameItemMotion
  /** 比例徽章 */
  badge?: GameItemMotion
  /** 徽章上的數字停在哪一列：0 是自己的，1 是上一款的 */
  rate?: TrackKey[]
  /** 返水金額的膠囊 */
  pill?: GameItemMotion
  /** 膠囊裡的金額停在哪一列：0 是自己的，1 是空的，2 是上一款的，-1 也是空的 */
  amount?: TrackKey[]
}

/** 還沒拿到遊戲時的一格怎麼動，沒寫到的東西就是看不到 */
export type GameBoneMotion = {
  /** 整格 */
  card: GameItemMotion
  /** 翻面時露出來的凹槽：透明度 */
  well?: TrackKey[]
  /** 放封面的底板 */
  plate?: GameItemMotion
  /** 底板中間的分類圖示：透明度 */
  icon?: TrackKey[]
  /** 空的膠囊：透明度 */
  pill?: TrackKey[]
}

/** 一格怎麼動 */
export type GameCellPlan = {
  /** 上一類的那一款 */
  old: GameMotion
  /** 這一類的那一款 */
  next: GameMotion
  /** 還沒拿到遊戲時的底板 */
  bone?: GameBoneMotion
}

/** 換上一批遊戲的完整時間表 */
export type GamePlan = {
  /** 露得出來的每一格，由左到右、由上到下 */
  cells: GameCellPlan[]
  /** 底板蓋在上一類的上面，沒寫到就是墊在下面 */
  isBoneOver?: boolean
  /** 沒有遊戲時出現的那張圖，有遊戲就不給 */
  empty?: Pick<GameItemMotion, "opacity" | "y" | "scale"> & {
    /** 落地壓扁：上下 */
    squash?: TrackKey[]
  }
  /** 第一款開始出現的時刻（ms） */
  startAt: number
  /** 這一種最關鍵的那一刻（ms） */
  beat: { ms: number; label: string }
  /** 全部落定的時刻（ms） */
  doneAt: number
  /** 全部播完（ms） */
  endAt: number
}
