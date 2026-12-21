/**
 * 充值方式：
 * walletA → 電子錢包，有返利
 * walletB → 電子錢包，最低存款比卡價高
 * onlineBank → 網銀，有返利
 * qrPay → 實付金額由第三方回傳，存款頁不顯示金額欄
 * bankTransfer → 銀行轉帳，會員自己去銀行轉
 * redeemCode → 兌換碼
 */
// prettier-ignore
export type WeeklyCardDepositChannelKey = "walletA" | "walletB" | "onlineBank" | "qrPay" | "bankTransfer" | "redeemCode"

/**
 * 選了充值方式之後，下方換成什麼：
 * form → 一般存款表單
 * bank → 銀行清單，點進去看收款帳號
 * redeem → 兌換碼輸入
 */
export type WeeklyCardDepositChannelMode = "form" | "bank" | "redeem"

/**
 * 卡價不在限額內的充值方式怎麼顯示：
 * keep → 照常顯示
 * disabled → 置灰不能點
 * hidden → 不顯示
 */
export type WeeklyCardDepositOutOfLimit = "keep" | "disabled" | "hidden"

/**
 * 沒有充值方式收得了卡價時顯示什麼：
 * bare → 列表是空的，什麼都沒有
 * tip → 一段提示與回周卡頁的按鈕
 */
export type WeeklyCardDepositEmpty = "bare" | "tip"

/**
 * 蓋在存款頁上的彈窗：
 * confirmHome → 送出後的提示，按鈕回首頁
 * confirmWeekly → 送出後的提示，按鈕回周卡頁
 * firstDeposit → 首存挽留
 * weeklyPromo → 周卡推廣
 * maya → Maya 專用的存款彈窗
 */
// prettier-ignore
export type WeeklyCardDepositOverlay = "confirmHome" | "confirmWeekly" | "firstDeposit" | "weeklyPromo" | "maya"

/** 示意畫面的狀態 */
export type WeeklyCardDepositState = {
  /** 是不是從周卡頁帶卡價進來的 */
  isWeekly: boolean
  /** 選中的充值方式 */
  selected: WeeklyCardDepositChannelKey
  /** 不顯示的充值方式 */
  hiddenChannels: WeeklyCardDepositChannelKey[]
  /** 卡價不在限額內的充值方式怎麼顯示 */
  outOfLimit: WeeklyCardDepositOutOfLimit
  /** 沒有充值方式收得了卡價時顯示什麼，null 是還有充值方式可用 */
  empty: WeeklyCardDepositEmpty | null
  /** 充值方式右上角的返利角標 */
  hasRebateBadge: boolean
  /** 底部的額外獎勵 */
  hasExtraBar: boolean
  /** 底部的廣告輪播 */
  hasAds: boolean
  /** 蓋在存款頁上的彈窗 */
  overlay: WeeklyCardDepositOverlay | null
  /** 會員進不了存款頁時的說明 */
  note: string | null
  /** 這個畫面在示意什麼 */
  caption: string
}

/**
 * 情境：
 * now → 現在的存款頁
 * weekly → 周卡模式，金額鎖定
 * q1* → 情境 1：三種鎖不住金額的充值方式，照現況或隱藏
 * q2* → 情境 2：卡價不在限額內的充值方式
 * q3* → 情境 3：沒有充值方式收得了卡價
 * q4* → 情境 4：返利角標、額外獎勵、廣告輪播
 * q5* → 情境 5：送出後帶會員去哪
 * q6* → 情境 6：離開時的兩個挽留彈窗
 * q7* → 情境 7：Maya 與 GLife 用戶
 */
export type WeeklyCardDepositSceneKey =
  | "weekly"
  | "q1AllKeep"
  | "q1AllHide"
  | "q1RedeemHide"
  | "q1RedeemKeep"
  | "q1BankHide"
  | "q1BankKeep"
  | "q1ThirdHide"
  | "q1ThirdKeep"
  | "q2Disabled"
  | "q2Hidden"
  | "q3Bare"
  | "q3Tip"
  | "q4Keep"
  | "q4Hide"
  | "q5Home"
  | "q5Weekly"
  | "q6Promo"
  | "q6First"
  | "q6Skip"
  | "q7MayaPopup"
  | "q7MayaPage"
  | "q7GlifeSilent"
  | "q7GlifeTip"

/** 一種充值方式的配置 */
export type WeeklyCardDepositChannel = {
  key: WeeklyCardDepositChannelKey
  name: string
  mode: WeeklyCardDepositChannelMode
  /** 返利百分比，0 是沒有 */
  rebate: number
  /** 單筆最低存款 */
  min: number
  /** 單筆最高存款 */
  max: number
  /** 存款頁要不要填金額 */
  hasAmount: boolean
}

/** 充值方式列表上的一格 */
export type WeeklyCardDepositTile = {
  key: WeeklyCardDepositChannelKey
  name: string
  /** 返利角標上的百分比，0 是不顯示 */
  rebate: number
  isSelected: boolean
  isDisabled: boolean
}

/** 金額欄 */
export type WeeklyCardDepositAmount = {
  value: number
  /** 不能改 */
  isLocked: boolean
  /** 快捷金額 */
  quick: { value: number; isActive: boolean }[]
}

/** 整個示意畫面要顯示什麼 */
export type WeeklyCardDepositView = {
  caption: string
  note: string | null
  hasDailyBanner: boolean
  tiles: WeeklyCardDepositTile[]
  /** 充值方式下方換成什麼，empty 是沒有充值方式可用 */
  mode: WeeklyCardDepositChannelMode | "empty"
  empty: WeeklyCardDepositEmpty | null
  hasPromotion: boolean
  /** 優惠加贈的金額 */
  bonus: number
  /** 金額欄，null 是不顯示 */
  amount: WeeklyCardDepositAmount | null
  /** 底部額外獎勵的金額，0 是不顯示 */
  extra: number
  hasAds: boolean
  overlay: WeeklyCardDepositOverlay | null
}
