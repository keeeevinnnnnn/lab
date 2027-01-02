import { PORTAL_GONE } from "./constants"
import type { PortalSplitWord } from "./types"
import type { SpecBlock } from "@/components/SpecPage/types"

/** 這張對照表是哪一節 */
export const PORTAL_SPLIT_NO = "17.4"

/** 同一個舊字，在不同地方改成的新字，照英文字母排 */
// prettier-ignore
export const PORTAL_SPLIT_WORDS: PortalSplitWord[] = [
  { now: "Action", places: [
    { place: "實名驗證頁", after: "" },
    { place: "其他頁", after: "Manage" },
  ] },
  { now: "Agent", places: [
    { place: "下級代理頁的頁名", after: "Sub-Agents" },
  ] },
  { now: "Agent Account", places: [
    { place: "代理的充值彈窗", after: "Agent" },
    { place: "會員的充值彈窗", after: "Account" },
  ] },
  { now: "All", places: [
    { place: "三方投注記錄的狀態篩選", after: "All Status" },
    { place: "三方投注記錄、近期注單的類型篩選", after: "All Types" },
  ] },
  { now: "Amount after transaction", places: [
    { place: "資金明細", after: "Balance" },
    { place: "現金額度報表", after: "Balance After" },
  ] },
  { now: "Bet Amount", places: [
    { place: "會員報表的體育報表：手機版明細與總計的投注區", after: "Stake Amount" },
    { place: "代理報表的體育報表：手機版明細與總計", after: "Stake Amount" },
  ] },
  { now: "Bet Amount (Settled Area)", places: [
    { place: "代理報表的手機版卡片", after: "Stake Amount (Settled Area)" },
  ] },
  { now: "Bet Count", places: [
    { place: "會員報表的體育報表：手機版明細與總計", after: "Bets Placed/Count" },
    { place: "代理報表的體育報表：手機版明細與總計", after: "Bets Placed" },
    { place: "代理報表的第三方遊戲報表", after: "Transactions/Count" },
  ] },
  { now: "Credit Balance", places: [
    { place: "會員的充值彈窗", after: "Available Balance" },
  ] },
  { now: "Event amount、packet amount", places: [
    { place: "代理報表、會員報表的匯出檔", after: "Promotion Amount、Bonus Packet Amount" },
    { place: "會員報表，兩個合成一個", after: "Bonus Amount" },
  ] },
  { now: "Fee", places: [
    { place: "充值記錄", after: "Fee Amount" },
  ] },
  { now: "Google CAPTCHA", places: [
    { place: "登入頁", after: "Enter 6-digit code" },
    { place: "子帳號管理", after: "2FA QR Code" },
  ] },
  { now: "Hint", places: [
    { place: "會員充值的確認彈窗", after: "Confirmation" },
  ] },
  { now: "Login password", places: [
    { place: "會員的充值彈窗", after: "Account Password" },
  ] },
  { now: "Note", places: [
    { place: "代理列表、投注站兌換記錄、近期注單與投注站近期注單的手機版明細、個人中心、出款彈窗", after: "Remarks" },
  ] },
  { now: "Number of Bets", places: [
    { place: "會員報表的體育報表：投注區", after: "Bets Placed/Count" },
    { place: "代理報表、會員報表的體育報表：已結算區", after: "Settled Bets/Count" },
    { place: "會員報表的第三方遊戲報表", after: "Bets Placed" },
    { place: "代理報表的體育報表：投注區，現在寫 Number of bets", after: "Bets Placed" },
  ] },
  { now: "Online", places: [
    { place: "代理的會員頁、會員列表的欄名，格子裡的值不變", after: "Active Status" },
  ] },
  { now: "Order Number", places: [
    { place: "投注記錄、投注站投注記錄、投注站兌換記錄的篩選，現金額度報表、提現記錄", after: "Order No." },
  ] },
  { now: "Payment method", places: [
    { place: "提現記錄", after: "Payment Method" },
  ] },
  { now: "Please select type", places: [
    { place: "三方投注記錄的類型篩選", after: "All Types" },
  ] },
  { now: "Profit/Loss", places: [
    { place: "投注記錄、投注站投注記錄", after: "Win/Loss" },
    { place: "會員報表的體育報表", after: "Member Win/Loss" },
  ] },
  { now: "Real-name authentication", places: [
    { place: "實名驗證頁的按鈕", after: "Start KYC Verification" },
  ] },
  { now: "Recharge discount/fee", places: [
    { place: "代理報表", after: "Deposit Bonus/Commission" },
    { place: "會員報表", after: "Deposit Adjustment" },
  ] },
  { now: "Recharge Record", places: [
    { place: "選單與頁名", after: "Deposit Record" },
    { place: "頁籤", after: "Deposit Records" },
  ] },
  { now: "Stake", places: [
    { place: "代理報表、會員報表的體育報表", after: "Stake Amount" },
    { place: "代理報表、會員報表的第三方遊戲報表，三方投注記錄", after: "Bet Amount" },
  ] },
  { now: "Sub-Account Management", places: [
    { place: "子帳號管理頁的第一個頁籤", after: "Team Accounts" },
  ] },
  { now: "Time", places: [
    { place: "佣金報表的欄名與手機版卡片", after: "Settlement Time" },
    { place: "投注站兌換記錄", after: "Transfer Time" },
    { place: "提現記錄", after: "Withdrawal Time" },
  ] },
  { now: "Transaction Amount", places: [
    { place: "充值記錄", after: "Deposit Amount" },
  ] },
  { now: "Username", places: [
    { place: "代理的會員頁的頁名", after: "No. of Players" },
  ] },
  { now: "Verification Identity", places: [
    { place: "選單與頁名", after: "KYC" },
  ] },
  { now: "Win Amount", places: [
    { place: "三方投注記錄的手機版卡片", after: "Win/Loss" },
  ] },
  { now: "Withdraw amount", places: [
    { place: "提現記錄、提現確認彈窗", after: "Requested Amount" },
    { place: "提現表單", after: "Withdrawal Amount" },
  ] },
  { now: "Withdrawal amount", places: [
    { place: "出款彈窗的小標題，會員報表", after: "Withdrawal Amount" },
    { place: "出款彈窗小標題下的第一行", after: "Requested Amount" },
  ] },
  { now: "Withdrawal record", places: [
    { place: "提現頁的頁籤", after: "Withdrawal Records" },
  ] },
]

/** 表格上方的一段話 */
export const PORTAL_SPLIT_LEAD =
  "沒列到的地方維持原字。三種譯文與要新增哪一筆，寫在第 16、17 章的清單[[16.3]][[17.1]]。"

/** 複製給 AI 用的同一份內容，一處一列 */
export const PORTAL_SPLIT_BLOCKS: SpecBlock[] = [
  { type: "text", text: PORTAL_SPLIT_LEAD },
  {
    type: "table",
    head: ["現在", "哪裡", "改成"],
    rows: PORTAL_SPLIT_WORDS.flatMap(({ now, places }) =>
      places.map(({ place, after }) => ({
        cells: [now, place, after || PORTAL_GONE],
      })),
    ),
  },
]
