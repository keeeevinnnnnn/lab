import type { SpecBlock, SpecSection } from "@/components/SpecPage/types"

/** 參考圖跟表格寫得不一樣的那張對照表，是哪一節 */
export const PORTAL_REFS_NO = "19.4"

/** 參考圖跟表格寫得不一樣的字，一頁一列 */
export const PORTAL_REFS_TABLE: Extract<SpecBlock, { type: "table" }> = {
  type: "table",
  head: ["哪一頁", "表格寫的（照這個）", "參考圖畫的"],
  // prettier-ignore
  rows: [
    { cells: ["登入頁", "只有驗證碼這一欄多一行標籤", "帳號、密碼、驗證碼三欄都有標籤"] },
    { cells: ["直屬代理管理", "Enter username, name, email or phone", "Enter agent, username, email or phone"] },
    { cells: ["代理的充值彈窗", "Agent", "Agent Account"] },
    { cells: ["代理的帳號狀態變更彈窗", "Change Account Status\n沒有頁籤，這次不做", "Manage Account\n多畫了四個頁籤"] },
    { cells: ["直屬會員管理", "Enter username, name, email or phone\nActive Status\nWithdrawals", "Enter agent username, email or phone\nAvailability\nWithdrawal Amount"] },
    { cells: ["會員的充值彈窗", "Account\nEnter amount\nCurrent Balance", "Agent Account\nEnter deposit amount\nAvailable Balance"] },
    { cells: ["邀請碼管理", "Users Registered\nAdd QR Code\nCopy Link\nQR Code", "Registered Users\nAdd Code\nCopy Invite Link\nView QR Code"] },
    { cells: ["代理報表", "Stake Amount\nSingle Bets\nValid Bets\nTransactions/Count\nWin/Loss Amount", "Amount Staked\nSingle Bet\nNo. of Valid Bet\nTransactions Count\nWin/Loss"] },
    { cells: ["會員報表", "Stake Amount\nValid Bets\nWin/Loss Amount", "Amount Staked\nValid Bet\nWin/Loss"] },
    { cells: ["資金明細", "Account", "Agent"] },
    { cells: ["投注站兌換記錄", "Source Station\nDestination Station", "Source\nDestination"] },
    { cells: ["充值", "Deposit Records\nDeposit Time\nPlayer Information", "Deposit Record\nTime of Deposit\nDeposit Details"] },
    { cells: ["提現", "Withdrawal Time", "Time of Withdrawal"] },
    { cells: ["實名驗證", "Home > KYC\nStart KYC Verification", "Home > Know Your Customer (KYC)\nVerify Now"] },
    { cells: ["投注記錄", "Username\nBet Time\nBet Detail\nWin/Loss\nPlayer Rebate Amount\nSettled Time", "Member\nTime of Bet\nDetail\nProfit/Loss\nRebate Amount\nLast Modified"] },
  ],
}

/** 規格內容：沒有特別意見就照做的事，與參考圖跟表格不一樣的字 */
export const PORTAL_WORDING_DECIDED: SpecSection = {
  no: "19",
  title: "我們會這樣做",
  change: "有意見再說",
  group: "要回答的題目",
  summary:
    "這些不用逐題回答，前面各章已經照這樣寫。運營寫了的都改，沒寫到的不動。\n第 1 到 11 條的字面容易看錯，第 12 到 16 條是我們自己判斷的，先看這兩段。覺得不對，說第幾條，我們再改。",
  copyNote: "先定的做法，前面各章已經照這樣寫；有人提出意見才改",
  items: [
    {
      no: "19.1",
      title: "運營寫了就照寫，字面容易看錯的",
      isDigest: true,
      blocks: [
        {
          type: "table",
          head: ["#", "什麼", "我們會這樣做", "為什麼請你看一眼", "誰看"],
          // prettier-ignore
          rows: [
            { cells: ["1", "提現表單的 Turnover check", "改成 Turnover Requirement", "這一格是流水不夠時要扣掉的錢，不是要求的流水。查看流水的彈窗裡，要求的流水叫 Need bet money[[11.4#Turnover check]]", "運營"] },
            { cells: ["2", "會員在不在線上：Online、Offline", "代理的會員頁與會員列表，一起改成 Activated、Deactivated", "會被當成帳號有沒有啟用。旁邊的 Status 才是帳號狀態，停用的帳號那裡也寫 Deactivated，兩欄會出現同一個字[[4.3#會員現在在線上|代理的會員頁]]。會員列表運營只寫了欄名，用的是同一筆字，值一起改[[5.1#會員現在在線上|會員列表]]", "運營"] },
            { cells: ["3", "同一頁有兩個一樣的名字，或一個名字底下有兩個數字", "照寫，不另外取名", "兩個一樣的名字：\n· 代理報表的匯出檔有兩欄 Stake Amount，前一欄是投注，後一欄是已結算[[8.1#Stake|前一欄]]\n· 會員列表的 Deposits / Withdrawals 是次數，後面的 Withdrawals 是金額[[5.1#Count of Deposit/Withdrawal#Total Withdrawal|這兩欄]]\n· 近期注單篩選的 Bet Type 是球種，表格的 Bet Type 是單式或串關[[14.1#Type|篩選]]\n一個名字兩個數字：\n· 投注記錄的 Bet Amount，是會員輸入的與實際下注的[[14.1#Stake/Bet Amount|投注記錄]]\n· 會員報表的 Bonus Amount，是活動與紅包[[9.1#Event amount/packet amount|會員報表]]", "運營"] },
            { cells: ["4", "抽進獎池的金額：代理報表的 Third-party Jackpot Contribution，會員報表的 Jackpot Rebate", "都改成 Jackpot Withdrawal Amount", "會被當成有人提款。格子裡是從每筆投注預抽進獎池的金額[[8.2#Third-party Jackpot Contribution|代理報表]]。運營只寫了代理報表，會員報表用的是同一筆字[[9.2#Jackpot Rebate|會員報表]]", "運營"] },
            { cells: ["5", "代理報表的 Membership Number", "改成 Member ID", "格子裡是下注的會員人數，不是編號。參考圖在體育報表頁籤畫的是 Player Count[[8.2#Membership Number]]", "運營"] },
            { cells: ["6", "代理報表的 Number of Bets", "改成 Single Bets", "會被當成單注。格子裡是所有已結算的注單筆數，會員報表的同一種數字叫 Settled Bets/Count[[8.1#Number of Bets]]", "運營"] },
            { cells: ["7", "代理報表的兩欄輸贏", "改成 Member Win/Loss、Actual Win/Loss，後面的括號拿掉", "拿掉之後，看不出一欄不含返水、一欄含返水，同一列兩個數字會不一樣[[8.1#Member Win/Loss (excl. rebate)#Actual Win/Loss (incl. rebate)|這兩欄]]", "運營"] },
            { cells: ["8", "三方投注記錄的 Update time", "改成 Settled Time", "格子裡是注單最後更新的時間，不一定是結算。運營自己也標了待確認，參考圖畫的是 Last Modified[[14.2#Update time]]", "運營"] },
            { cells: ["9", "會員充值彈窗的 Credit Balance", "改成 Current Balance。代理的充值彈窗、充值表單、個人中心維持 Credit Balance", "會被當成這位會員的餘額，其實是正在操作的代理自己還能用的額度。參考圖畫的是 Available Balance[[5.2#Credit Balance: 0]]", "運營"] },
            { cells: ["10", "給會員充值、提款的確認句", "照寫 to affiliate player001", "對象是會員，affiliate 是代理，要不要改成 to player[[5.3#Confirm if you are deposite to membership 【player001】？|充值的確認句]][[11.4#Confirm if you are withdrawal to【player001】？|提款的確認句]]", "運營"] },
            { cells: ["11", "近期注單匯出檔的輸贏欄", "跟畫面一樣寫 Win/Loss", "只換字的話，匯出檔的欄名會只剩 Win，要多動一小段程式[[17.1#Profit]]", "運營"] },
          ],
        },
      ],
    },
    {
      no: "19.2",
      title: "表格沒寫清楚，我們對過參考圖與程式才定的",
      isDigest: true,
      blocks: [
        {
          type: "table",
          head: ["#", "什麼", "我們會這樣做", "為什麼請你看一眼", "誰看"],
          // prettier-ignore
          rows: [
            { cells: ["12", "佣金報表的四個頁籤，運營標「可選」", "直接換成新名字。代理列表的佣金設定彈窗也跟著叫 GGR", "· 參考圖用紅框標出這四個頁籤\n· 負盈利佣金本來就是照 GGR 算的，新名字對得上\n· 四個字只有這一頁在用，換了不影響別的地方[[13.1#Neg. profit report#Turnover report#Neg. profit plan#Turnover plan|四個頁籤]]", "運營"] },
            { cells: ["13", "R8 會員的提款確認句，會員管理裡沒有提款彈窗", "用在提現表單的確認彈窗。充值表單的確認彈窗是同一種，一起換", "舊版後台在會員管理裡提款，新版搬到提現表單，只有那裡會問確不確定[[11.4#Confirm if you are withdrawal to【player001】？|提現]][[11.2#Confirm if you are deposite toplayer001|充值]]", "運營"] },
            { cells: ["14", "兩個列表的搜尋欄合成一格之後叫什麼", "叫 Account", "表格只寫了提示文字，兩張參考圖畫的都是 Account。這一格查得到帳號、名稱、信箱，叫 Username 太窄[[4.1#Manual Input|代理列表]][[5.1#Manual Input|會員列表]]", "運營"] },
            { cells: ["15", "R8 的 Upline → Username", "不用另外改", "這是舊版後台的字。同一行現在叫 Agent Account，已經照 R9 改成 Account[[5.2#Agent Account]]", "運營"] },
            { cells: ["16", "R21 兩張方案的 Time → Settlement Time", "沒有東西可以改", "方案的列表、新增與查看的彈窗都沒有 Time，只有 Created Time，已經照運營改成 Date Created[[13.2#Created Time]]", "運營"] },
          ],
        },
      ],
    },
    {
      no: "19.3",
      title: "旁邊換了，這些還是舊的",
      isDigest: true,
      blocks: [
        {
          type: "table",
          head: ["#", "什麼", "我們會這樣做", "為什麼請你看一眼", "誰看"],
          // prettier-ignore
          rows: [
            { cells: ["17", "表格與參考圖都沒有給字的", "維持原樣。要一起換的話，請給新的字", "· 充值頁都叫 Deposit 了，狀態還寫 Top up successfully、Recharge failed\n· 驗證通過，會員列表叫 Verified[[5.1#驗證通過|會員列表]]，充值、提現、實名驗證叫 Approved[[11.2#驗證通過|充值表單]]\n· 只停一個帳號的叫 Deactivated，連底下整條線一起停的還叫 DisabledAll[[4.1#整線停用|整線停用]]\n· Source Station 的下拉，第一個選項還叫 Platform[[10.2#Transfer Out Platform]]\n· 方案都叫 GGR 了，新增方案的彈窗還有一欄叫 Max negative profit tier[[13.2#Neg. profit plan]]", "運營"] },
            { cells: ["18", "匯出檔的欄名與檔名", "維持現在的做法，跟著語言變", "切成 Filipino 再匯出，欄名與檔名就是 Filipino，收檔案的人不一定看得懂", "產品"] },
          ],
        },
      ],
    },
    {
      no: PORTAL_REFS_NO,
      title: "參考圖跟表格寫得不一樣的，以表格為準",
      isDigest: true,
      isBoard: true,
      blocks: [PORTAL_REFS_TABLE],
    },
  ],
}
