import type {
  WeeklyCardDepositChannel,
  WeeklyCardDepositSceneKey,
  WeeklyCardDepositState,
  WeeklyCardDepositView,
} from "./types"

/** 周卡的卡價（示意用的假資料） */
export const WEEKLY_CARD_DEPOSIT_PRICE = 500

/** 現在的存款頁上會員填的金額（示意用的假資料） */
const NORMAL_AMOUNT = 1000

/** 優惠券加贈的百分比（示意用的假資料） */
export const WEEKLY_CARD_DEPOSIT_COUPON_RATE = 10

/** 快捷金額（示意用的假資料） */
const QUICK_AMOUNTS = [200, 500, 1000, 2000, 5000, 10000]

/** 充值方式（示意用的假資料） */
// prettier-ignore
export const WEEKLY_CARD_DEPOSIT_CHANNELS: WeeklyCardDepositChannel[] = [
  { key: "walletA", name: "Wallet A", mode: "form", rebate: 2, min: 100, max: 50000, hasAmount: true },
  { key: "walletB", name: "Wallet B", mode: "form", rebate: 0, min: 1000, max: 50000, hasAmount: true },
  { key: "onlineBank", name: "Online Bank", mode: "form", rebate: 1, min: 200, max: 100000, hasAmount: true },
  { key: "qrPay", name: "QR Pay", mode: "form", rebate: 0, min: 0, max: 0, hasAmount: false },
  { key: "bankTransfer", name: "Bank Transfer", mode: "bank", rebate: 0, min: 0, max: 0, hasAmount: false },
  { key: "redeemCode", name: "Redeem Code", mode: "redeem", rebate: 0, min: 0, max: 0, hasAmount: false },
]

/** 現在的存款頁 */
const NOW: WeeklyCardDepositState = {
  isWeekly: false,
  selected: "walletA",
  hiddenChannels: [],
  outOfLimit: "keep",
  empty: null,
  hasRebateBadge: true,
  hasExtraBar: true,
  hasAds: true,
  overlay: null,
  note: null,
  caption: "現在的存款頁：金額自己填，優惠券自動勾上。",
}

/** 周卡模式：金額帶入卡價並鎖定、優惠券與每日存款 banner 隱藏 */
const WEEKLY: WeeklyCardDepositState = {
  ...NOW,
  isWeekly: true,
  caption:
    "改版後從周卡頁進來的存款頁：金額鎖在卡價。點左邊任一列，看那個情境會變成怎樣。",
}

/** 可以切過去的情境，各情境的兩版畫面不放進欄頭 */
// prettier-ignore
export const WEEKLY_CARD_DEPOSIT_SCENES: { value: WeeklyCardDepositSceneKey; label: string; isHidden?: boolean; state: WeeklyCardDepositState }[] = [
  { value: "weekly", label: "周卡模式（金額鎖定）", isHidden: true, state: WEEKLY },

  { value: "q1AllKeep", label: "三種照現況", isHidden: true, state: { ...WEEKLY, caption: "三種都還在列表上，會員都點得到。" } },
  { value: "q1AllHide", label: "三種都隱藏", isHidden: true, state: { ...WEEKLY, hiddenChannels: ["redeemCode", "bankTransfer", "qrPay"], caption: "三種都隱藏：列表上只剩鎖得住金額的渠道。" } },
  { value: "q1RedeemKeep", label: "兌換碼照現況", isHidden: true, state: { ...WEEKLY, selected: "redeemCode", caption: "點了兌換碼：下面變成輸入兌換碼，跟買周卡無關。" } },
  { value: "q1RedeemHide", label: "兌換碼隱藏", isHidden: true, state: { ...WEEKLY, hiddenChannels: ["redeemCode"], caption: "列表上沒有兌換碼。" } },
  { value: "q1BankKeep", label: "銀行轉帳照現況", isHidden: true, state: { ...WEEKLY, selected: "bankTransfer", caption: "點了銀行轉帳：下面變成銀行清單，沒有金額欄，轉多少會員自己決定。" } },
  { value: "q1BankHide", label: "銀行轉帳隱藏", isHidden: true, state: { ...WEEKLY, hiddenChannels: ["bankTransfer"], caption: "列表上沒有銀行轉帳。" } },
  { value: "q1ThirdKeep", label: "第三方回傳金額的渠道照現況", isHidden: true, state: { ...WEEKLY, selected: "qrPay", caption: "點了這類渠道（示意的 QR Pay）：沒有金額欄，鎖不了卡價。" } },
  { value: "q1ThirdHide", label: "第三方回傳金額的渠道隱藏", isHidden: true, state: { ...WEEKLY, hiddenChannels: ["qrPay"], caption: "列表上沒有這類渠道（示意的 QR Pay）。" } },

  { value: "q2Disabled", label: "置灰不能點", isHidden: true, state: { ...WEEKLY, outOfLimit: "disabled", caption: "Wallet B 最低要存 1,000，收不了卡價 500：置灰不能點（置灰的樣子是示意，還沒有設計稿）。" } },
  { value: "q2Hidden", label: "直接不顯示", isHidden: true, state: { ...WEEKLY, outOfLimit: "hidden", caption: "Wallet B 最低要存 1,000，收不了卡價 500：列表上不顯示。" } },

  { value: "q3Bare", label: "照現況", isHidden: true, state: { ...WEEKLY, empty: "bare", caption: "沒有充值方式收得了卡價：列表是空的，沒有任何說明。" } },
  { value: "q3Tip", label: "加提示與按鈕", isHidden: true, state: { ...WEEKLY, empty: "tip", caption: "沒有充值方式收得了卡價：給一段提示與一顆按鈕（版面與文案是示意，還沒有設計稿）。" } },

  { value: "q4Keep", label: "照現況", isHidden: true, state: { ...WEEKLY, caption: "返利角標、額外獎勵、廣告輪播都還在（廣告圖由後台配置，這裡用色塊代替）。" } },
  { value: "q4Hide", label: "三樣都隱藏", isHidden: true, state: { ...WEEKLY, hasRebateBadge: false, hasExtraBar: false, hasAds: false, caption: "返利角標、額外獎勵、廣告輪播都拿掉，只剩選渠道與送出。" } },

  { value: "q5Home", label: "照現況", isHidden: true, state: { ...WEEKLY, overlay: "confirmHome", caption: "送出後的提示：按鈕是 Play Now，按了回首頁。" } },
  { value: "q5Weekly", label: "回周卡頁", isHidden: true, state: { ...WEEKLY, overlay: "confirmWeekly", caption: "送出後的提示：按鈕改成回周卡頁（按鈕文案是示意）。" } },

  { value: "q6Promo", label: "周卡推廣彈窗", isHidden: true, state: { ...WEEKLY, overlay: "weeklyPromo", caption: "按返回時跳出周卡推廣彈窗（標題與卡片用中性樣式代替正式圖）。" } },
  { value: "q6First", label: "首存挽留彈窗", isHidden: true, state: { ...WEEKLY, overlay: "firstDeposit", caption: "按返回時跳出首存挽留彈窗（只有手機版會跳）。" } },
  { value: "q6Skip", label: "兩個都跳過", isHidden: true, state: { ...WEEKLY, caption: "按返回直接離開存款頁，兩個彈窗都不跳。" } },

  { value: "q7MayaPopup", label: "Maya 照現況", isHidden: true, state: { ...NOW, overlay: "maya", note: "在周卡頁點 Deposit，不會進存款頁，原地開 Maya 專用的存款彈窗。", caption: "Maya 專用的存款彈窗：金額自己填，沒有帶卡價也沒有鎖定。" } },
  { value: "q7MayaPage", label: "Maya 也進周卡存款頁", isHidden: true, state: { ...WEEKLY, caption: "Maya 用戶跟其他會員一樣，進金額鎖定的存款頁。" } },
  { value: "q7GlifeSilent", label: "GLife 照現況", isHidden: true, state: { ...WEEKLY, note: "在周卡頁點 Deposit，沒有任何反應，會員停在周卡頁。", caption: "GLife 用戶（後台沒開放存提）：點了沒反應。" } },
  { value: "q7GlifeTip", label: "GLife 給提示", isHidden: true, state: { ...WEEKLY, note: "在周卡頁點 Deposit，跳出提示告訴會員目前不能存款，會員停在周卡頁。", caption: "GLife 用戶（後台沒開放存提）：給一句提示（文案待產品提供）。" } },
]

/** 進頁面時的情境 */
export const WEEKLY_CARD_DEPOSIT_DEFAULT_SCENE: WeeklyCardDepositSceneKey =
  "weekly"

/** 取某個情境的畫面狀態 */
export const getWeeklyCardDepositSceneState = (
  value: WeeklyCardDepositSceneKey,
): WeeklyCardDepositState =>
  WEEKLY_CARD_DEPOSIT_SCENES.find((scene) => scene.value === value)?.state ??
  NOW

/** 這個充值方式收不收得了這個金額，上下限是 0 代表不設限 */
const isInLimit = (channel: WeeklyCardDepositChannel, amount: number) => {
  if (!channel.hasAmount) return true
  if (channel.min && amount < channel.min) return false
  return !(channel.max && amount > channel.max)
}

/**
 * 由畫面狀態算出整個示意畫面要顯示什麼。
 * 用在右側示意畫面（Screen）
 */
export const getWeeklyCardDepositView = (
  state: WeeklyCardDepositState,
): WeeklyCardDepositView => {
  const value = state.isWeekly ? WEEKLY_CARD_DEPOSIT_PRICE : NORMAL_AMOUNT
  const shown =
    state.empty === null
      ? WEEKLY_CARD_DEPOSIT_CHANNELS.filter(
          (channel) =>
            !state.hiddenChannels.includes(channel.key) &&
            (state.outOfLimit !== "hidden" || isInLimit(channel, value)),
        )
      : []
  const isDisabled = (channel: WeeklyCardDepositChannel) =>
    state.outOfLimit === "disabled" && !isInLimit(channel, value)
  const selected =
    shown.find(
      (channel) => channel.key === state.selected && !isDisabled(channel),
    ) ?? shown.find((channel) => !isDisabled(channel))

  const hasPromotion = !state.isWeekly && selected?.mode === "form"
  const bonus = hasPromotion
    ? (value * WEEKLY_CARD_DEPOSIT_COUPON_RATE) / 100
    : 0
  const rebate = selected?.hasAmount ? (value * selected.rebate) / 100 : 0

  return {
    caption: state.caption,
    note: state.note,
    hasDailyBanner: !state.isWeekly,
    tiles: shown.map((channel) => ({
      key: channel.key,
      name: channel.name,
      rebate: state.hasRebateBadge ? channel.rebate : 0,
      isSelected: channel.key === selected?.key,
      isDisabled: isDisabled(channel),
    })),
    mode: selected?.mode ?? "empty",
    empty: state.empty,
    hasPromotion,
    bonus,
    amount: selected?.hasAmount
      ? {
          value,
          isLocked: state.isWeekly,
          quick: QUICK_AMOUNTS.map((quick) => ({
            value: quick,
            isActive: quick === value,
          })),
        }
      : null,
    extra: state.hasExtraBar ? bonus + rebate : 0,
    hasAds: state.hasAds,
    overlay: state.overlay,
  }
}
