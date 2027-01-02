import type { SpecSection } from "@/components/SpecPage/types"

/** 規格內容：跟運營表格不一樣的字，改成什麼、為什麼 */
export const PORTAL_WORDING_DIFF: SpecSection = {
  no: "19",
  title: "跟運營表格不一樣的字",
  change: "名字要對得上那一格放的東西",
  group: "另外記下來的",
  summary:
    "這幾個字照表格寫，會跟那一格放的東西對不起來，所以換掉了。英文以這份為準。",
  items: [
    {
      no: "19.1",
      title: "改成什麼，為什麼",
      blocks: [
        {
          type: "table",
          head: ["表格寫的", "這份改成", "在哪裡", "那一格放的是什麼"],
          versions: { now: 0, after: 1 },
          // prettier-ignore
          rows: [
            { cells: ["Member ID", "Player Count", "代理報表的會員人數[[8.2#Membership Number|這一欄]]", "人數，不是帳號"] },
            { cells: ["Single Bets", "Settled Bets/Count", "代理報表的已結算注單數[[8.1#Number of Bets|這一欄]]", "已結算的筆數，不是單關"] },
            { cells: ["Jackpot Withdrawal Amount", "Jackpot Contribution", "代理報表的獎池提撥[[8.2#Third-party Jackpot Contribution|這一欄]]\n會員報表的獎池提撥[[9.2#Jackpot Rebate|這一欄]]", "提撥到獎池的錢，不是提現"] },
            { cells: ["Requested Amount", "Amount Withdrawn", "提現記錄的實際出款[[11.3#Actual Withdrawal Amount|這一欄]]", "真的付出去的錢。例如申請 1,000、扣掉 50，這一格是 950"] },
            { cells: ["Amount Withdrawn", "Requested Amount", "提現記錄的申請金額[[11.3#Withdraw amount|這一欄]]", "會員申請的錢。例如申請 1,000、扣掉 50，這一格是 1,000"] },
            { cells: ["Turnover Requirement", "Turnover Deduction", "提現表單的流水扣款[[11.4#Turnover check|這一欄]]", "流水不足扣掉的錢，不是流水要求"] },
            { cells: ["Current Balance", "Available Balance", "會員充值彈窗的餘額[[5.2#Credit Balance: 0|這一行]]", "代理自己的額度，不是會員的餘額"] },
            { cells: ["to affiliate", "to player", "會員列表的充值確認句[[5.3#Confirm if you are deposite to membership 【player001】？|這一句]]\n充值表單的確認句[[11.2#Confirm if you are deposite toplayer001|這一句]]\n提現表單的確認句[[11.4#Confirm if you are withdrawal to【player001】？|這一句]]", "對象是會員。給代理的那一句照表格寫 affiliate"] },
            { cells: ["Activated / Deactivated", "Online / Offline", "代理的會員頁，在線狀態的值[[4.3#會員現在在線上#會員現在不在線上|這兩種]]\n會員列表，在線狀態的值[[5.1#會員現在在線上#會員現在不在線上|這兩種]]", "現在在不在線上。Deactivated 已經用來表示帳號停用"] },
          ],
        },
      ],
    },
  ],
}
