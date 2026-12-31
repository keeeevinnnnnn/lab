import type { SpecSection } from "@/components/SpecPage/types"

/** 規格內容：沒有特別意見就照做的事，與參考圖跟表格不一樣的字 */
export const PORTAL_WORDING_DECIDED: SpecSection = {
  no: "19",
  title: "我們會這樣做",
  change: "有意見再說",
  group: "要回答的題目",
  summary:
    "這些不用逐題回答。原則是**運營寫明要改的照寫，標可選或沒寫到的先不動**，不一起改會變成兩種叫法的才跟著改。\n字面最容易看成別的意思的排在最前面，第 1 到 9 條，先看這幾條就好。看過覺得不對，說第幾條，我們再改。",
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
            { cells: ["1", "會員在不在線上：Online、Offline", "代理的會員頁與會員列表，一起改成 Activated、Deactivated", "會被當成帳號有沒有啟用。旁邊的 Status 才是帳號狀態，停用的帳號那裡也寫 Deactivated，兩欄會出現同一個字[[4.3#會員現在在線上|代理的會員頁]]。會員列表運營只寫了欄名，用的是同一筆字，值一起改[[5.1#會員現在在線上|會員列表]]", "運營"] },
            { cells: ["2", "改完會有兩個一樣名字的三頁", "照寫，不另外取名", "· 代理報表有兩欄 Stake Amount，一欄是投注金額，一欄是已結算的。畫面上有分組標題，匯出檔沒有，兩欄會一模一樣[[8.1#Stake#Bet Amount#Bet Amount (Bet Area)#Bet Amount (Settled Area)|這幾個字]]\n· 會員列表的 Deposits / Withdrawals 是次數，後面的 Withdrawals 是金額[[5.1#Count of Deposit/Withdrawal#Total Withdrawal|這兩欄]]。要分開的話，金額可以叫 Withdrawal Amount\n· 近期注單篩選的 Bet Type 是球種，表格的 Bet Type 是單式或串關[[14.1#Type|篩選]]。要分開的話，篩選可以叫 Game Type", "運營"] },
            { cells: ["3", "抽進獎池的金額：代理報表的 Third-party Jackpot Contribution，會員報表的 Jackpot Rebate", "都改成 Jackpot Withdrawal Amount", "會被當成有人提款。格子裡是從每筆投注預抽進獎池的金額[[8.2#Third-party Jackpot Contribution|代理報表]]。運營只寫了代理報表，會員報表用的是同一筆字[[9.2#Jackpot Rebate|會員報表]]", "運營"] },
            { cells: ["4", "代理報表的 Membership Number", "改成 Member ID", "格子裡是下注的會員人數，不是編號。參考圖在體育報表頁籤畫的是 Player Count[[8.2#Membership Number]]", "運營"] },
            { cells: ["5", "代理報表的 Number of Bets", "改成 Single Bets", "會被當成單注。格子裡是所有已結算的注單筆數，會員報表的同一種數字叫 Settled Bets/Count[[8.1#Number of Bets]]", "運營"] },
            { cells: ["6", "代理報表的兩欄輸贏", "改成 Member Win/Loss、Actual Win/Loss，後面的括號拿掉", "拿掉之後，看不出一欄不含返水、一欄含返水，同一列兩個數字會不一樣[[8.1#Member Win/Loss (excl. rebate)#Actual Win/Loss (incl. rebate)|這兩欄]]。會員報表的手機版用的是同一筆字，一起改[[9.1#Win/Lose (no rebate)|會員報表的手機版]]", "運營"] },
            { cells: ["7", "三方投注記錄的 Update time", "改成 Settled Time", "格子裡是注單最後更新的時間，不一定是結算。運營自己也標了待確認，參考圖畫的是 Last Modified[[14.2#Update time]]", "運營"] },
            { cells: ["8", "會員充值彈窗的 Credit Balance", "改成 Current Balance。代理的充值彈窗、充值表單、個人中心維持 Credit Balance", "會被當成這位會員的餘額，其實是正在操作的代理自己還能用的額度。參考圖畫的是 Available Balance[[5.2#Credit Balance: 0]]", "運營"] },
            { cells: ["9", "充值記錄的 Deposit Count、Fee Amount", "照寫", "· Deposit Count 讀起來是次數，線上的中文寫的是充值總人數[[11.1#Total number of top-ups]]\n· Fee Amount 讀起來是手續費，接口的說明寫的是返利[[11.1#Transaction Amount/Fee → Fee Amount]]\n算的不是次數、不是手續費的話，請告訴我們", "後端"] },
            { cells: ["10", "投注記錄的 Stake/Bet Amount，會員報表的 Event amount/packet amount", "名字合成一個，Bet Amount 與 Bonus Amount。格子裡的兩個金額都留著，不加總", "一個名字底下有兩個數字：投注記錄是會員輸入的與實際下注的[[14.1#Stake/Bet Amount|投注記錄]]，會員報表是活動與紅包[[9.1#Event amount/packet amount|會員報表]]", "運營"] },
            { cells: ["11", "提現記錄的 User Info", "改成 Player ID", "格子裡是「Member full name：帳號」，沒有 ID[[11.4#User Info]]。出款彈窗裡，這一列下面緊接著 Full Name，兩個都叫全名，上面那個其實是帳號[[11.3#Real Name]]", "運營"] },
            { cells: ["12", "會員列表的 Register IP", "改成 IP Address", "這是註冊時的 IP，旁邊還有一欄 Last IP[[5.1#Register IP]]", "運營"] },
            { cells: ["13", "充值給會員的確認句", "照寫 to affiliate player001", "充值的對象是會員，affiliate 是代理，要不要改成 to player[[5.3#Confirm if you are deposite to membership 【player001】？|會員充值的確認句]]", "運營"] },
            { cells: ["14", "新增邀請碼的彈窗標題", "改成 Add QR Code", "新增的是邀請碼，QR Code 是新增之後才有的。參考圖畫的是 Add Code[[6.1#Add Code]]", "運營"] },
            { cells: ["15", "兩張報表的充值優惠", "各用各的：代理報表 Deposit Bonus/Commission，會員報表 Deposit Adjustment", "同一種優惠有兩個名字[[8.3#Recharge discount/fee|代理報表]][[9.1#Recharge discount/fee|會員報表]]", "運營"] },
            { cells: ["16", "提現表單的 Turnover check", "改成 Turnover Requirement", "這一格是流水不夠時要扣掉的錢，不是要求的流水。查看流水的彈窗裡，要求的流水叫 Need bet money[[11.5#Turnover check]]", "運營"] },
            { cells: ["17", "12 月 10 日已經先改過的 26 條英文", "再換成運營文件的新字", "這些字剛改過一次", "運營"] },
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
            { cells: ["18", "佣金報表四個頁籤的新名字", "先不換。要換的話，字已經列在清單裡[[16.4#Neg. profit report#Turnover report#Neg. profit plan#Turnover plan|四個新名字]]", "運營標的是「可選」", "運營"] },
            { cells: ["19", "選單第一項 Main", "維持 Main", "麵包屑第一層叫 Home，兩個名字不同。改名表沒有列到它，參考圖畫的是 Home", "運營"] },
            { cells: ["20", "子帳號管理的兩個頁籤", "維持現在的字，只換麵包屑", "麵包屑叫 Team Accounts、Role Permissions，跟頁籤不同。第二個頁籤現在是 Sub- Account Permission Management，連字號後面多一個空格", "運營"] },
            { cells: ["21", "代理報表的第三個頁籤", "維持 Funds Report", "運營文件寫成 Fund Reports，但沒有列成要改的字", "運營"] },
            { cells: ["22", "R8 寫的 Upline → Username", "先不改", "會員的充值彈窗沒有 Upline 這一欄，是不是指新增代理的彈窗[[5.2#Upline]]", "運營"] },
            { cells: ["23", "R21 寫的兩張方案 Time → Settlement Time", "先不改", "方案的列表沒有 Time 這一欄，只有 Created Time[[13.3#Created Time]]，是不是多寫了", "運營"] },
            { cells: ["24", "會員的提款確認句", "這次不做，等有提款彈窗再加", "會員管理裡沒有提款彈窗，這一句沒有地方放[[5.3#（現在沒有）|這一句]]。提現表單的確認彈窗有一句意思一樣的，是不是指那一句", "運營"] },
            { cells: ["25", "手機版的麵包屑", "維持只有頁名", "運營的範圍包含手機版，但沒有另外寫手機版的麵包屑[[2.3]]", "產品"] },
            { cells: ["26", "寫死在程式裡的字", "只處理投注記錄：Jackpot、Jackpot Bonus，與手機版明細的中文 [主]、[客]", "其他的切語言還是英文，例如個人中心的圖表標題[[1.5#寫死在程式裡的字]]", "產品"] },
            { cells: ["27", "匯出檔的欄名與檔名", "維持現在的做法，跟著語言變", "切成 Filipino 再匯出，欄名與檔名就是 Filipino，收檔案的人不一定看得懂[[1.5#匯出檔的欄名與檔名]]", "產品"] },
            { cells: ["28", "搜尋欄的新提示文字", "確定搜得到電話才換", "新的提示寫可以用 phone 搜。代理列表現在沒有用電話搜的選項；會員列表搜不搜得到，要後端確認[[2.6#Enter username, name, email or phone|要等的字]]", "後端"] },
            { cells: ["29", "佣金提現頁", "完全不動，共用的九個字拆開", "Agent Account、Amount after transaction、Time、Transaction Amount、Order Number、Note、Payment method、Withdrawal record、Please select type 跟別頁是同一筆字，不拆開會跟著變。怎麼拆在改字清單[[16.3#Order Number#Please select type|兩個字]][[17.1#Agent Account#Amount after transaction#Time#Note#Payment method#Withdrawal record|六個字]][[17.2#Transaction Amount/Fee]]", "產品"] },
            { cells: ["30", "沒有列到的狀態字", "維持原樣：充值與提現記錄的每一種狀態、充值記錄的欄名 State、代理列表手機版明細的 State、Approved、banBet", "改完之後，充值頁都叫 Deposit，狀態還寫 Top up successfully、Recharge failed。驗證通過在會員列表叫 Verified[[5.1#驗證通過]]，在充值、提現、實名驗證叫 Approved[[11.3#驗證通過]]", "運營"] },
            { cells: ["31", "充值表單與提現表單的確認句", "維持原樣：Confirm if you are deposite to …、Confirm if you are withdrawal to …", "運營只寫了會員彈窗的句子。這兩句英文有錯字，說法也跟另外兩個彈窗不一樣", "運營"] },
            { cells: ["32", "會員報表的 Profit/Loss 與 Actual Win/Loss (Excl. Rebate)", "維持原樣", "同一個輸贏金額，電腦版叫 Profit/Loss，手機版卡片與明細跟著代理報表變成 Member Win/Loss，手機版總計叫 Actual Win/Loss (Excl. Rebate)。現在就是三種叫法，要不要統一成一個[[9.1#Win/Lose (no rebate)]]", "運營"] },
            { cells: ["33", "幾個零星的字", "維持原樣：This week、This month、Last month、Platform、Click here to void previous captcha", "旁邊的字換了，這幾個還是舊的：\n· 快捷鈕只有 Last Week 變大寫[[7.1#Last weed]]\n· Source Station 的下拉，第一個選項還叫 Platform[[10.2#Transfer Out Platform]]\n· 按 2FA QR Code 開的彈窗，裡面還寫 captcha[[12.1#Google CAPTCHA]]", "運營"] },
            { cells: ["34", "整線停用的狀態 DisabledAll", "維持 DisabledAll", "停用有兩種：只停這個帳號，跟連他底下整條線一起停。運營只寫了前一種改叫 Deactivated，旁邊會一個新字、一個舊字[[4.1#整線停用|代理列表]][[4.3#整線停用|代理的會員頁]][[5.1#整線停用|會員列表]]。要一起改的話，可以叫 Deactivated All", "運營"] },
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
            { cells: ["35", "Language Preference 的位置", "排在 Account 選單的 Change password 下面", "參考圖都沒有畫出來[[1.2#1　搬位置|搬位置]]", "產品"] },
            { cells: ["36", "側邊欄最後一項的語言切換", "拿掉，只留 Account 選單一個地方", "運營只寫了在 Account 選單切。電腦版參考圖的側邊欄都沒有畫這一項[[1.2#1　搬位置|搬位置]]", "運營"] },
            { cells: ["37", "手機版的另一批字", "跟電腦版換成同一個字。報表卡片的 Bet Amount (Bet Area)、Bet Amount (Settled Area)，改成 Stake Amount 加原本的括號", "會員列表、兩張報表、投注記錄的手機版存的是另一批字，運營沒有列到", "產品"] },
            { cells: ["38", "充值表單與提現表單的 Action", "留著，跟其他頁一起變成 Manage", "實名驗證頁是整個拿掉，這兩個表單運營沒有寫[[11.6#Action]]", "產品"] },
            { cells: ["39", "代理與會員的充值確認彈窗", "代理的那一句，用會員那一句新的。兩個彈窗原本那一行金額都留著", "運營只在會員的彈窗寫了新句子。句子裡已經有金額，下面又有一行，金額會出現兩次[[4.2#Confirm if you are deposite to Affiliate agent001?|代理]][[5.3#Confirm if you are deposite to membership 【player001】？|會員]]", "運營"] },
            { cells: ["40", "運營沒有列到的頁，麵包屑開頭", "一起改成 Home，佣金提現除外：\n· Home > Main Agent Management > Sub-Agents\n· Home > Password Management\n· Home > Betting Station Bet Record", "下級代理頁、密碼管理（含登入後要求先改密碼的那一頁）、投注站投注記錄[[2.3#Location > Agent#Location > Password Management#Location > Betting Station Bet Record|這三頁]]", "產品"] },
            { cells: ["41", "大代理登入時，代理列表與代理會員頁的麵包屑", "照選單的名字，第二層寫 Agent Management", "投注站的選單叫 Main Agent Management，大代理的叫 Agent Management，運營只寫了前一種", "運營"] },
            { cells: ["42", "停用的另外兩種寫法", "都改成 Deactivated：子帳號列表的 Block Up，充值、提現、實名驗證三個表單的 Deactivate", "運營只寫了代理與會員的 Disabled。不一起改，同一種狀態會有三種寫法[[12.1#停用]][[11.3#停用]]", "運營"] },
            { cells: ["43", "會員報表的匯出檔，活動金額與紅包金額", "維持兩欄，寫 Promotion Amount、Bonus Packet Amount，跟代理報表一樣", "畫面上合成一欄 Bonus Amount，匯出檔本來就是兩欄。合成一格放兩個數字，在試算表裡沒辦法加總[[9.1#Event amount/packet amount]]", "產品"] },
            { cells: ["44", "會員報表與三方投注記錄的 Rebate Amount", "跟近期注單一起改成 Player Rebate Amount", "運營只寫了近期注單。它們同樣是給會員的返水[[9.2#Rebate Amount]][[14.2#Rebate Amount]]", "運營"] },
            { cells: ["45", "近期注單與充值記錄的 Remark", "一起改成 Remarks", "這次 Note 都改成 Remarks，只剩這一筆是單數[[14.1#Remark]][[11.1#Remark]]", "運營"] },
            { cells: ["46", "代理的帳號狀態變更彈窗，三個選項怎麼排", "從一橫列改成一行一個，說明寫在選項底下", "運營的文字只寫了各配一行說明，排法是照參考圖的。電腦版的彈窗寬 582，一橫列放不下三句說明。參考圖把充值、改密碼、佣金、狀態做成同一個彈窗的四個頁籤，還多了 Enable Agent 與 Status Summary，那些是功能調整，不在這份[[4.4#Change Status|這個彈窗]]", "運營"] },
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
            { cells: ["登入頁", "只有驗證碼這一欄多一行標籤", "帳號、密碼、驗證碼三欄都有標籤"] },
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
            { cells: ["提現", "Withdrawal Time", "Time of Withdrawal"] },
            { cells: ["實名驗證", "Home > KYC\nStart KYC Verification", "Home > Know Your Customer (KYC)\nVerify Now"] },
            { cells: ["投注記錄", "Username\nBet Time\nBet Detail\nWin/Loss\nPlayer Rebate Amount\nSettled Time", "Member\nTime of Bet\nDetail\nProfit/Loss\nRebate Amount\nLast Modified"] },
          ],
        },
      ],
    },
  ],
}
