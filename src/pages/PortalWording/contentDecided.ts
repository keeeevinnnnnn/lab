import type { SpecSection } from "@/components/SpecPage/types"

/** 規格內容：沒有特別意見就照做的事，與參考圖跟表格不一樣的字 */
export const PORTAL_WORDING_DECIDED: SpecSection = {
  no: "19",
  title: "我們會這樣做",
  change: "有意見再說",
  group: "要回答的題目",
  summary:
    "這些不用逐題回答。原則是**運營寫明要改的照寫，標可選或沒寫到的先不動**。\n看過覺得不對，說第幾條就好，我們再改。",
  copyNote: "先定的做法，前面各章已經照這樣寫；有人提出意見才改",
  items: [
    {
      no: "19.1",
      title: "照運營寫的換",
      isDigest: true,
      blocks: [
        {
          type: "text",
          text: "新字跟格子裡的內容有一點出入，或兩個地方叫法不同。運營寫了，就照寫。",
        },
        {
          type: "table",
          head: ["#", "什麼", "我們會這樣做", "為什麼請你看一眼", "誰看"],
          // prettier-ignore
          rows: [
            { cells: ["1", "投注記錄的 Stake/Bet Amount", "改成 Bet Amount，格子裡的兩個金額都留著", "兩個金額是會員下注時輸入的、實際下注的總額，有些盤口不一樣[[14.1#Stake/Bet Amount]]", "運營"] },
            { cells: ["2", "提現記錄的 User Info", "改成 Player ID", "格子裡是「Member full name：帳號」，沒有 ID[[11.4#User Info]]", "運營"] },
            { cells: ["3", "會員列表的 Register IP", "改成 IP Address", "這是註冊時的 IP，旁邊還有一欄 Last IP[[5.1#Register IP]]", "運營"] },
            { cells: ["4", "充值給會員的確認句", "照寫 to affiliate player001", "充值的對象是會員，affiliate 是代理，要不要改成 to player[[5.3#Confirm if you are deposite to membership 【player001】？|會員充值的確認句]]", "運營"] },
            { cells: ["5", "新增邀請碼的彈窗標題", "改成 Add QR Code", "新增的是邀請碼，QR Code 是新增之後才有的。參考圖畫的是 Add Code[[6.1#Add Code]]", "運營"] },
            { cells: ["6", "兩張報表的充值優惠", "各用各的：代理報表 Deposit Bonus/Commission，會員報表 Deposit Adjustment", "同一種優惠有兩個名字[[8.3#Recharge discount/fee|代理報表]][[9.1#Recharge discount/fee|會員報表]]", "運營"] },
            { cells: ["7", "會員報表的活動金額與紅包金額", "欄名合成一個 Bonus Amount，格子裡維持兩個金額，不加總", "一個名字底下有兩個數字[[9.1#Event amount/packet amount]]", "產品"] },
            { cells: ["8", "12 月 10 日已經先改過的 26 條英文", "再換成運營文件的新字", "這些字剛改過一次[[2.1]]", "運營"] },
          ],
        },
      ],
    },
    {
      no: "19.2",
      title: "先不動的",
      isDigest: true,
      blocks: [
        {
          type: "text",
          text: "運營標可選、沒有寫到，或寫了但畫面上找不到，都維持現在的樣子。",
        },
        {
          type: "table",
          head: ["#", "什麼", "我們會這樣做", "為什麼請你看一眼", "誰看"],
          // prettier-ignore
          rows: [
            { cells: ["9", "佣金報表四個頁籤的新名字", "先不換。要換的話，字已經列在清單裡[[16.4]]", "運營標的是「可選」[[13.1]]", "運營"] },
            { cells: ["10", "選單第一項 Main", "維持 Main", "麵包屑第一層叫 Home，兩個名字不同。改名表沒有列到它，參考圖畫的是 Home[[2.2]]", "運營"] },
            { cells: ["11", "子帳號管理的兩個頁籤", "維持 Sub-Account Management、Sub-Account Permission Management，只換麵包屑", "麵包屑叫 Team Accounts、Role Permissions，跟頁籤不同[[12.1]][[12.2]]", "運營"] },
            { cells: ["12", "代理報表的第三個頁籤", "維持 Funds Report", "運營文件寫成 Fund Reports，但沒有列成要改的字[[8.3]]", "運營"] },
            { cells: ["13", "R8 寫的 Upline → Username", "先不改", "會員的充值彈窗沒有 Upline 這一欄，是不是指新增代理的彈窗[[5.2#Upline]]", "運營"] },
            { cells: ["14", "R21 寫的兩張方案 Time → Settlement Time", "先不改", "方案的列表沒有 Time 這一欄，只有 Created Time，是不是多寫了[[13.3]]", "運營"] },
            { cells: ["15", "會員的提款確認句", "這次不做，等有提款彈窗再加", "程式裡沒有會員的提款彈窗，這一句沒有地方放[[5.3]]", "產品"] },
            { cells: ["16", "手機版的麵包屑", "維持只有頁名", "運營的範圍包含手機版，但沒有另外寫手機版的麵包屑[[2.3]]", "產品"] },
            { cells: ["17", "寫死在程式裡的英文", "只處理投注記錄的 Jackpot 與 Jackpot Bonus", "其他的切語言還是英文，例如個人中心的圖表標題[[1.5#寫死在程式裡的英文]]", "產品"] },
            { cells: ["18", "匯出檔的欄名與檔名", "維持現在的做法，跟著語言變", "切成 Filipino 再匯出，欄名與檔名就是 Filipino，收檔案的人不一定看得懂[[1.5#匯出檔的欄名與檔名]]", "產品"] },
            { cells: ["19", "搜尋欄的新提示文字", "確定搜得到電話才換", "新的提示寫可以用 phone 搜，現在搜不搜得到還沒確認[[2.6#Enter username, name, email or phone|要等的字]]", "後端"] },
            { cells: ["20", "佣金提現頁", "完全不動，共用的三個字拆開", "Order Number、Note、Payment method 跟別頁是同一個字，不拆開會跟著變[[2.4#Order Number（投注記錄）|Order Number]][[2.4#Note]][[2.4#Payment method]]", "產品"] },
          ],
        },
      ],
    },
    {
      no: "19.3",
      title: "運營沒寫到，一起改的",
      isDigest: true,
      blocks: [
        {
          type: "text",
          text: "不一起改，同一個東西會有兩種叫法，或新的功能沒有地方放。",
        },
        {
          type: "table",
          head: ["#", "什麼", "我們會這樣做", "為什麼請你看一眼", "誰看"],
          // prettier-ignore
          rows: [
            { cells: ["21", "Language Preference 的位置", "排在 Account 選單的 Change password 下面", "參考圖都沒有畫出來[[1.2]]", "產品"] },
            { cells: ["22", "側邊欄最後一項的語言切換", "拿掉，只留 Account 選單一個地方", "運營只寫了在 Account 選單切。電腦版參考圖的側邊欄都沒有畫這一項[[1.2#1　搬位置|搬位置]]", "運營"] },
            { cells: ["23", "手機版明細的另一批字", "跟電腦版換成同一個字", "代理報表、會員報表、直屬會員管理的手機版明細存的是另一批字，運營沒有列到[[5.1]][[8.1]][[8.2]][[8.3]][[9.1]][[9.2]]", "產品"] },
            { cells: ["24", "充值表單與提現表單的 Action", "留著，跟其他頁一起變成 Manage", "實名驗證頁是整個拿掉，這兩個表單運營沒有寫[[11.6#Action]]", "產品"] },
            { cells: ["25", "代理的充值確認句", "用會員那一句新的", "運營只在會員的彈窗寫了新句子[[4.2#Confirm if you are deposite to Affiliate agent001?|代理充值的確認句]]", "運營"] },
            { cells: ["26", "運營沒有列到的頁，麵包屑開頭", "一起改成 Home，佣金提現除外", "有投注站投注記錄、密碼管理、下級代理頁[[2.3]]", "產品"] },
            { cells: ["27", "大代理登入時，代理列表與代理會員頁的麵包屑", "照選單的名字，第二層寫 Agent Management", "投注站的選單叫 Main Agent Management，大代理的叫 Agent Management，運營只寫了前一種[[4.1]][[4.3]]", "運營"] },
          ],
        },
      ],
    },
    {
      no: "19.4",
      title: "參考圖跟表格寫得不一樣的，以表格為準",
      isDigest: true,
      blocks: [
        {
          type: "text",
          text: "要用圖上那一個的，請運營標出來。",
        },
        {
          type: "table",
          head: ["哪一頁", "表格寫的（照這個）", "參考圖畫的"],
          // prettier-ignore
          rows: [
            { cells: ["直屬代理管理", "Enter username, name, email or phone", "Enter agent, username, email or phone"] },
            { cells: ["代理的充值彈窗", "Agent", "Agent Account"] },
            { cells: ["代理的帳號狀態變更彈窗", "Change Account Status", "Manage Account"] },
            { cells: ["直屬會員管理", "Enter username, name, email or phone\nActive Status\nWithdrawals", "Enter agent username, email or phone\nAvailability\nWithdrawal Amount"] },
            { cells: ["會員的充值彈窗", "Account\nEnter amount\nCurrent Balance", "Agent Account\nEnter deposit amount\nAvailable Balance"] },
            { cells: ["邀請碼管理", "Users Registered\nAdd QR Code\nCopy Link\nQR Code", "Registered Users\nAdd Code\nCopy Invite Link\nView QR Code"] },
            { cells: ["代理報表", "Stake Amount\nSingle Bets\nValid Bets\nTransactions/Count\nWin/Loss Amount", "Amount Staked\nSingle Bet\nNo. of Valid Bet\nTransactions Count\nWin/Loss"] },
            { cells: ["會員報表", "Stake Amount\nValid Bets\nWin/Loss Amount", "Amount Staked\nValid Bet\nWin/Loss"] },
            { cells: ["資金明細", "Account", "Agent"] },
            { cells: ["投注站兌換記錄", "Source Station\nDestination Station", "Source\nDestination"] },
            { cells: ["充值", "Deposit Records\nDeposit Time\nPlayer Information", "Deposit Record\nTime of Deposit\nDeposit Details"] },
            { cells: ["提現", "Withdrawal Time\nRequested Amount", "Time of Withdrawal\nTransaction Amount"] },
            { cells: ["實名驗證", "Home > KYC\nStart KYC Verification", "Home > Know Your Customer (KYC)\nVerify Now"] },
            { cells: ["投注記錄", "Username\nBet Time\nBet Detail\nWin/Loss\nPlayer Rebate Amount\nSettled Time", "Member\nTime of Bet\nDetail\nProfit/Loss\nRebate Amount\nLast Modified"] },
          ],
        },
      ],
    },
  ],
}
