/**
 * 示意畫面停在哪一頁：
 * buy → 購買頁
 * pay → 充值頁
 * pass → 持卡頁
 * home → 首頁，獎勵彈窗只在這裡彈
 * msg → 消息中心的站內信
 * admin → 管理後台
 */
export type WeeklyPassPage = "buy" | "pay" | "pass" | "home" | "msg" | "admin"

/**
 * 獎勵類型：
 * cash → 彩金
 * points → 積分
 * spin → 免費旋轉
 * coupon → 優惠券
 * bet → 免費投注
 */
export type WeeklyPassReward = "cash" | "points" | "spin" | "coupon" | "bet"

/** 一份獎勵：類型與前台寫出來的字 */
export type WeeklyPassPrize = { type: WeeklyPassReward; text: string }

/** 某一天的兩份獎勵與任務條件 */
export type WeeklyPassDay = {
  checkin: WeeklyPassPrize
  task: WeeklyPassPrize
  /** 任務條件的金額 */
  goal: number
}

/**
 * 充值頁的優惠券區塊：
 * hidden → 不顯示（定案的做法）
 * pass → 顯示周卡券並勾著
 * other → 改勾別張券
 * none → 都不勾
 * more → 點開券的列表
 */
export type WeeklyPassCoupon = "hidden" | "pass" | "other" | "none" | "more"

/**
 * 管理後台的畫面：
 * step3 → 參與對象的會員等級
 * step4 → 活動條件
 * step4Apply → 活動條件，勾了套用至其他等級
 * step4Error → 活動條件，扣除金額大於充值要求
 * step6 → 提交預覽
 * message → 消息推送的新增設定彈窗
 */
// prettier-ignore
export type WeeklyPassAdmin = "step3" | "step4" | "step4Apply" | "step4Error" | "step6" | "message"

/**
 * 後台步驟 4 正在講的那一塊：
 * level → VIP 等級配置整塊
 * tabs → VIP 等級頁籤
 * deposit → 充值要求
 * deduct → 成功後扣除金額
 * pair → 充值要求與扣除金額那一排
 * rewards → 獎勵配置表
 * grand → 七日大獎整塊
 * grandCheckin → 簽到大獎
 * grandTask → 任務大獎
 * common → 通用設置有調整的兩塊
 * remind → 兩個提醒開關
 * claim → 兩個領取方式
 */
// prettier-ignore
export type WeeklyPassAdminPart = "level" | "tabs" | "deposit" | "deduct" | "pair" | "rewards" | "grand" | "grandCheckin" | "grandTask" | "common" | "remind" | "claim"

/** 持卡頁的狀態 */
export type WeeklyPassCard = {
  /** 今天是第幾天 */
  today: number
  /** 正在看第幾天，沒點別天就是今天 */
  view: number
  /** 過去沒簽到的天數 */
  missedCheckin: number[]
  /** 過去沒完成任務的天數 */
  missedTask: number[]
  /** 今天的任務是充值還是投注 */
  taskKind: "deposit" | "bet"
  /** 今天的任務完成了 */
  isTaskDone: boolean
  /** Day 7 兩個大獎都入賬了 */
  isGrandIn: boolean
  /** 獎勵換成名稱很長的券 */
  isLongName: boolean
}

/**
 * 天數列某一格的樣子：
 * ok → 簽到、任務都完成
 * missed → 沒拿齊
 * today → 今天
 * future → 還沒到
 * gold → Day 7 還沒到
 */
export type WeeklyPassDayLook = "ok" | "missed" | "today" | "future" | "gold"

/**
 * 持卡頁一份獎勵右邊顯示什麼：
 * credited → 已入賬
 * missed → 那天沒拿到
 * action → 今天還沒完成，放任務按鈕
 * none → 還沒到，不顯示
 */
export type WeeklyPassResult = "credited" | "missed" | "action" | "none"

/** 每日獎勵彈窗的狀態 */
export type WeeklyPassDaily = {
  day: number
  /** 過去沒拿齊的天數 */
  missed: number[]
  /** 上方換成拿到簽到大獎 */
  hasCheckinGrand: boolean
  /** 今天的任務下面多一行任務大獎 */
  hasTaskGrandChance: boolean
  /** 今天的任務已經完成 */
  isTaskDone: boolean
  /** 獎勵換成名稱很長的券 */
  isLongName: boolean
}

/**
 * 蓋在頁面上的彈窗：
 * daily → 每日獎勵彈窗
 * leave → 離開提醒彈窗
 * rules → Rules Modal
 */
export type WeeklyPassDialog = "daily" | "leave" | "rules"

/**
 * 首頁最上方的任務獎勵頂部彈窗：
 * task → 任務獎勵入賬
 * grand → Day 7 連同任務大獎一起入賬
 */
export type WeeklyPassToast = "task" | "grand"

/**
 * 情境：
 * buy* → 購買頁
 * msg → 站內信
 * pay* → 充值頁與離開提醒
 * pass* → 持卡頁
 * home → 首頁，沒有彈窗
 * pop* / toast* → 首頁的獎勵彈窗
 * rules → Rules Modal
 * cpn* → 優惠券方案的充值頁
 * adm* → 管理後台
 */
export type WeeklyPassSceneKey =
  | "buy"
  | "buyBanner"
  | "buyPlan"
  | "buyPreview"
  | "buyGrand"
  | "buyProcessing"
  | "buyMechanics"
  | "msg"
  | "pay"
  | "payLeave"
  | "passDay1"
  | "pass"
  | "passBanner"
  | "passInfo"
  | "passGrand"
  | "passDays"
  | "passCheckin"
  | "passTask"
  | "passMechanics"
  | "passBet"
  | "passTaskDone"
  | "passMissTask"
  | "passMissCheckin"
  | "passMissBoth"
  | "passViewPast"
  | "passViewMissed"
  | "passViewFuture"
  | "passDay7"
  | "passGrandIn"
  | "passLongName"
  | "home"
  | "popDaily"
  | "popDay1"
  | "pop7Both"
  | "pop7Checkin"
  | "pop7Task"
  | "pop7None"
  | "popLongName"
  | "toastTask"
  | "toastGrand"
  | "rules"
  | "cpn"
  | "cpnMore"
  | "cpnOther"
  | "cpnNone"
  | "adm3"
  | "adm4"
  | "adm4Level"
  | "adm4Tabs"
  | "adm4Deposit"
  | "adm4Deduct"
  | "adm4Pair"
  | "adm4Rewards"
  | "adm4Grand"
  | "adm4GrandCheckin"
  | "adm4GrandTask"
  | "adm4Common"
  | "adm4Remind"
  | "adm4Claim"
  | "adm4Apply"
  | "adm4Error"
  | "adm6"
  | "admMsg"

/**
 * 購買頁、持卡頁由上到下的區塊：
 * banner → 頂部 Banner
 * plan → 購買頁的方案卡
 * preview → 購買頁的 7 天獎勵預覽
 * info → 持卡頁的卡片信息
 * grand → Day 7 大獎
 * days → 持卡頁的天數列
 * checkin → 持卡頁的簽到卡
 * task → 持卡頁的任務卡
 * mechanics → General Mechanics
 */
export type WeeklyPassPart =
  | "banner"
  | "plan"
  | "preview"
  | "info"
  | "grand"
  | "days"
  | "checkin"
  | "task"
  | "mechanics"

/** 一頁由上到下的區塊，畫成手機框外的標註 */
export type WeeklyPassParts = {
  /** 這幾塊寫在哪個小節，從標註點的算是從那裡點的 */
  no: string
  items: {
    value: WeeklyPassPart
    /** 跟那個小節的表的列名一樣 */
    label: string
    /** 點了換到那一列的畫面 */
    scene: WeeklyPassSceneKey
  }[]
}

/** 示意畫面的狀態 */
export type WeeklyPassState = {
  page: WeeklyPassPage
  /** 這個畫面在示意什麼 */
  caption: string
  /** 正在講的那一塊 */
  focus?: WeeklyPassPart
  /** 購買頁的按鈕在處理中 */
  isProcessing?: boolean
  /** 充值頁的優惠券區塊 */
  coupon?: WeeklyPassCoupon
  /** 持卡頁 */
  card?: WeeklyPassCard
  dialog?: WeeklyPassDialog
  /** 每日獎勵彈窗 */
  daily?: WeeklyPassDaily
  toast?: WeeklyPassToast
  /** 管理後台的哪一張 */
  admin?: WeeklyPassAdmin
  /** 後台步驟 4 正在講的那一塊 */
  adminFocus?: WeeklyPassAdminPart
  /** 畫面上的鈕按了去哪一張 */
  taps?: Record<string, WeeklyPassSceneKey | null>
  /** 這張畫面之後會怎樣 */
  note?: string
}
