import type { SpecSection } from "@/components/SpecPage/types"

/** 規格內容：要產品與運營回覆的事 */
export const PORTAL_WORDING_OPEN: SpecSection[] = [
  {
    no: "15",
    title: "待產品確認",
    change: "待產品確認",
    tone: "ask",
    group: "整理稿",
    summary:
      "對照線上畫面與程式之後，還要有人回答的事。「誰回」是我們先填的，找錯人請直接改。\n先回兩組：15.1 的第 1 到第 3 題，決定三種新語言什麼時候能排進來；15.2 的第 1 到第 3 題，提現的金額照表格改會寫反。\n其他題還沒回，不擋沒有疑問的字先做。定了就寫進各節，從這裡拿掉。",
    items: [
      {
        no: "15.1",
        title: "語言",
        blocks: [
          {
            type: "text",
            tag: { label: "待產品確認", tone: "ask" },
            text: "一列一題，請直接回覆。",
          },
          {
            type: "table",
            head: ["#", "要回覆的問題", "為什麼問", "參考做法", "誰回"],
            // prettier-ignore
            rows: [
              { cells: ["1", "三種新語言的譯文誰提供、誰審？", "Filipino 與 Cebuano 都缺四分之三，Taglish 一筆都沒有。已有的 Cebuano 有幾筆翻錯意思；已有的 Filipino 讀起來像 Taglish，要算哪一種[[1.6#Filipino]]", "運營提供並定稿", "運營"] },
              { cells: ["2", "譯文沒補齊，可以先上線嗎？", "沒有譯文的字顯示英文，畫面會兩種語言混在一起[[1.6]]", "一種語言全部補齊才放進清單", "產品"] },
              { cells: ["3", "換英文、拿掉中文、加三種新語言，要同一天上線嗎？", "換英文不用等譯文。綁在一起，英文就要等到三種語言都翻完[[2.7]]", "換英文先上。拿掉中文跟第一種新語言同一天，不然語言清單只剩英文一個", "產品"] },
              { cells: ["4", "登入頁的語言下拉要留著嗎？留著的話，手機版那顆鈕拿掉國旗後顯示什麼？", "運營的話有兩種讀法：附的截圖就是登入頁這顆下拉，寫的是拿掉國旗；切換的地方卻只寫了 Account 選單，還沒登入的人看不到。\n手機版那顆鈕裡只有一面國旗，拿掉就空了[[1.2]]", "留著下拉，拿掉國旗。手機版換成地球圖示，跟運營的參考圖一樣", "產品"] },
              { cells: ["5", "Language Preference 排在 Account 選單的第幾項？", "參考圖都沒有畫出來[[1.2]]", "排在 Change password 下面", "產品"] },
              { cells: ["6", "原本選中文的人，改版後直接看到英文，要不要先通知？", "中文整個拿掉，他們沒有得選[[1.4#原本選中文]]", "直接換成英文，不通知", "運營"] },
              { cells: ["7", "三種新語言是整個介面都要翻，對嗎？", "運營文件開頭寫「界面文案（字段名、按鈕、列名、Before/After 值等）保留英文」。我們讀成那份中文文件自己的寫法，不是產品的規則[[1.5#選單、欄名、按鈕、頁籤、提示文字|欄名與按鈕]]", "對，欄名與按鈕也要翻", "運營"] },
              { cells: ["8", "管理後台（BO）由誰改、什麼時候改？", "運營的範圍表寫 BO 也要改，但沒有列出要改哪些字。我們只看過代理後台的程式[[1.1]]", "規則照這份，要改的字另外列、另外排", "產品"] },
              { cells: ["9", "同一套程式的其他平台，也一起改嗎？", "這套程式現在有四個平台在用[[1.1]]", "四個平台一起改", "產品"] },
              { cells: ["10", "後端給的字，三種新語言由誰翻？", "成功失敗的訊息、球種玩法、權限裡的選單名稱都是後端給的[[1.5#成功與失敗的訊息]]", "後端補，沒有的回英文", "後端"] },
              { cells: ["11", "寫死的英文這次要不要一起翻？", "個人中心的圖表標題這類字切語言不會變[[1.5#寫死在程式裡的英文]]", "只處理這份有列到的 Jackpot 兩個字", "產品"] },
              { cells: ["12", "匯出檔的欄名與檔名，要跟著語言變嗎？", "現在會跟著變：切成 Filipino 再匯出，欄名與檔名就是 Filipino。收檔案的人不一定看得懂[[1.5#匯出檔的欄名與檔名]]", "照現在，跟著語言變", "產品"] },
              { cells: ["13", "側邊欄最後一項的語言切換要拿掉，對嗎？", "運營只寫了在 Account 選單切，沒有寫側邊欄那一項怎麼辦。電腦版參考圖的側邊欄都沒有畫這一項，我們讀成拿掉[[1.2#1　搬位置|第 1 件]]", "拿掉，只留 Account 選單一個地方", "運營"] },
            ],
          },
        ],
      },
      {
        no: "15.2",
        title: "新名字跟欄位的內容對不上",
        blocks: [
          {
            type: "text",
            tag: { label: "待產品確認", tone: "ask" },
            text: "照表格改完，看的人會以為是另一個東西。這一節都請運營回覆，一列選一個字；第 11 題要先請後端確認算的是什麼。",
          },
          {
            type: "table",
            head: [
              "#",
              "要回覆的問題",
              "格子裡實際是什麼",
              "可以選的字",
              "在哪",
            ],
            // prettier-ignore
            rows: [
              { cells: ["1", "**實際出款的金額要叫 Requested Amount 嗎？**", "實際出款的金額。Requested 的意思是申請的，看起來跟第 2 題寫反了", "Requested Amount（運營寫的）\nActual Withdrawal Amount（現在的字）\nAmount Withdrawn（跟第 2 題對調）", "[[11.4#Actual Withdrawal Amount]]"] },
              { cells: ["2", "**會員申請的金額要叫 Amount Withdrawn 嗎？**", "會員申請的金額。Amount Withdrawn 的意思是已經提出去的", "Amount Withdrawn（運營寫的）\nWithdraw amount（現在的字）\nRequested Amount（跟第 1 題對調）", "[[11.4#Withdraw amount]]"] },
              { cells: ["3", "**提現表單的輸入框要叫什麼？**運營的表格沒有列到", "正要提的金額，還沒送出。現在跟第 2 題是同一個字", "Withdrawal Amount（參考圖畫的）\nWithdraw amount（現在的字）", "[[11.5#Withdraw amount]]"] },
              { cells: ["4", "在線與離線要叫 Activated、Deactivated 嗎？會被當成帳號有沒有啟用", "這位會員現在在不在線上。旁邊另有一欄 Status 才是帳號狀態，改狀態的彈窗又把 Deactivated 用在永久停用[[4.4#Disabled|Deactivated]]", "Activated、Deactivated（運營寫的）\nOnline、Offline（現在的字）", "[[4.3#Online]]"] },
              { cells: ["5", "抽進獎池的金額要叫 Jackpot Withdrawal Amount 嗎？會被當成有人提款", "從每筆投注預抽進獎池的金額", "Jackpot Withdrawal Amount（運營寫的）\nThird-party Jackpot Contribution（現在的字）", "[[8.2#Third-party Jackpot Contribution|Jackpot Contribution]]"] },
              { cells: ["6", "會員人數要叫 Member ID 嗎？", "下注的會員人數。線上的中文也寫成「會員編號」，跟內容對不上", "Member ID（運營寫的）\nMembership Number（現在的字）\nPlayer Count（參考圖在體育報表頁籤畫的）", "[[8.2#Membership Number]]"] },
              { cells: ["7", "已結算的注單數要叫 Single Bets 嗎？會被當成單注", "所有已結算的注單筆數", "Single Bets（運營寫的）\nNumber of Bets（現在的字）\nSettled Bets/Count（會員報表用的）", "[[8.1#Number of Bets]]"] },
              { cells: ["8", "更新時間要叫 Settled Time 嗎？運營自己也標了待確認", "注單最後更新的時間，不一定是結算", "Settled Time（運營寫的）\nUpdate time（現在的字）\nLast Modified（參考圖畫的）", "[[14.4#Update time]]"] },
              { cells: ["9", "一格有兩個金額，只叫 Bet Amount 可以嗎？", "會員下注時輸入的金額、實際下注的總額，有些盤口兩個不一樣", "Bet Amount（運營寫的）\nStake/Bet Amount（現在的字）", "[[14.2#Stake/Bet Amount]]"] },
              { cells: ["10", "會員帳號要叫 Player ID 嗎？", "「Member full name：帳號」，沒有 ID", "Player ID（運營寫的）\nUser Info（現在的字）", "[[11.4#User Info]]"] },
              { cells: ["11", "Deposit Count 算的是人數還是次數？", "線上的中文寫的是充值總人數", "Deposit Count（運營寫的）\nTotal number of top-ups（現在的字）", "[[11.1#Total number of top-ups|Total number of top-ups]]"] },
              { cells: ["12", "代理自己的可用額度要叫 Current Balance 嗎？會被當成這位會員的餘額", "正在操作的代理自己還能用的額度。Current Balance 現在指的是會員的餘額，這次改叫 Balance[[5.1#Current Balance]]，同一個詞換了意思", "Current Balance（運營寫的）\nCredit Balance（現在的字，運營在個人中心也用這個）\nAvailable Balance（參考圖畫的）", "[[5.2#Credit Balance: 0]]"] },
              { cells: ["13", "註冊時的 IP 只叫 IP Address，跟旁邊的 Last IP 分得出來嗎？", "註冊時的 IP", "IP Address（運營寫的）\nRegister IP（現在的字）", "[[5.1#Register IP]]"] },
              { cells: ["14", "充值給會員的確認句寫 to affiliate，要不要改成 to player？", "充值的對象是會員，affiliate 是代理", "to affiliate（運營寫的）\nto player", "[[5.3#Confirm if you are deposite to membership 【player001】？|會員充值的確認句]]"] },
              { cells: ["15", "新增邀請碼的彈窗要叫 Add QR Code 嗎？", "新增的是邀請碼，QR Code 是新增之後才有的", "Add QR Code（運營寫的）\nAdd Code（現在的字，參考圖也是）", "[[6.1#Add Code]]"] },
              { cells: ["16", "代理報表的兩欄輸贏刪掉「含、不含返水」，看得出數字為什麼不同嗎？", "Member Win/Loss 不含返水，Actual Win/Loss 含返水，同一列兩個數字會不一樣", "Member Win/Loss、Actual Win/Loss（運營寫的）\n後面加上 (excl. rebate)、(incl. rebate)（現在的字）", "[[8.1#Member Win/Loss (excl. rebate)|Member Win/Loss]]\n[[8.1#Actual Win/Loss (incl. rebate)|Actual Win/Loss]]"] },
            ],
          },
        ],
      },
      {
        no: "15.3",
        title: "同名，或同一個東西兩種叫法",
        blocks: [
          {
            type: "text",
            tag: { label: "待產品確認", tone: "ask" },
            text: "一列一題，請直接回覆。",
          },
          {
            type: "table",
            head: ["#", "要回覆的問題", "在哪", "誰回"],
            // prettier-ignore
            rows: [
              { cells: ["1", "代理報表會有兩欄都叫 Stake Amount：一欄是投注金額，一欄是已結算的投注金額。要不要換掉其中一個？", "[[8.1#Stake]]", "運營"] },
              { cells: ["2", "會員列表的 Deposits / Withdrawals 是次數，隔壁的 Withdrawals 是金額。後者要不要叫 Withdrawal Amount？", "[[5.1#Count of Deposit/Withdrawal|次數]]\n[[5.1#Total Withdrawal|金額]]", "運營"] },
              { cells: ["3", "同一種充值優惠，代理報表叫 Deposit Bonus/Commission，會員報表叫 Deposit Adjustment。要不要統一？", "[[8.3#Recharge discount/fee|代理報表]]\n[[9.1#Recharge discount/fee|會員報表]]", "運營"] },
              { cells: ["4", "會員報表把活動金額與紅包金額合成 Bonus Amount，格子裡仍是兩個數字。維持兩個，還是加總成一個？", "[[9.1#Event amount/packet amount]]", "產品"] },
              { cells: ["5", "佣金報表四個頁籤的新名字標的是「可選」，這次用不用？", "[[13.1]]", "運營"] },
              { cells: ["6", "代理的會員頁把 Online／Offline 換成 Activated／Deactivated，會員列表只寫了欄名。會員列表的值要不要一起換？", "[[5.1#Online（欄名）]]", "運營"] },
              { cells: ["7", "麵包屑第一層叫 Home，選單第一項現在叫 Main，改名表沒有列到它。要不要一起改成 Home？參考圖畫的是 Home", "[[2.2]]", "運營"] },
              { cells: ["8", "實名驗證頁拿掉 Action 這個字，按鈕留著。充值表單與提現表單有一樣的字，運營沒有寫。一起拿掉，還是改成 Manage？", "[[11.6#Action]]", "產品"] },
              { cells: ["9", "子帳號管理的兩個頁籤，新的麵包屑叫 Team Accounts、Role Permissions，頁籤現在叫 Sub-Account Management、Sub- Account Permission Management，運營沒有寫頁籤要不要改。要不要一起改成麵包屑的名字？", "[[12.1]]\n[[12.2]]", "運營"] },
              { cells: ["10", "代理報表的第三個頁籤現在叫 Funds Report，運營文件寫 Fund Reports，但沒有列成要改的字。要不要改？", "[[8.3]]", "運營"] },
            ],
          },
        ],
      },
      {
        no: "15.4",
        title: "範圍",
        blocks: [
          {
            type: "text",
            tag: { label: "待產品確認", tone: "ask" },
            text: "一列一題，請直接回覆。",
          },
          {
            type: "table",
            head: ["#", "要回覆的問題", "參考做法", "誰回"],
            // prettier-ignore
            rows: [
              { cells: ["1", "12 月 10 日已經先改過 26 條英文，這次要再換成運營文件的新字嗎？", "要，以運營文件為準[[2.1]]", "運營"] },
              { cells: ["2", "手機版明細的另一批字，要一起換嗎？", "一起換，同一個欄位同一個字[[2.5]]", "產品"] },
              { cells: ["3", "佣金提現頁要完全不動，還是讓共用的字跟著變？運營寫「不做任何改動，頁面及其各頁籤保持現狀」，但 Order Number、Note、Payment method 跟別頁是同一個字，不拆開會變成 Order No.、Remarks、Payment Method", "照原文不動，三個字拆開[[2.4#Order Number（投注記錄）|Order Number]][[2.4#Note]][[2.4#Payment method]]", "產品"] },
              { cells: ["4", "角色權限裡的選單名稱由後端給，後端要不要一起改？", "一起改，不然同一頁有兩種叫法[[12.2]]", "後端"] },
              { cells: ["5", "會員的提款確認句現在沒有地方可以放：程式裡沒有會員的提款彈窗。是要新做，還是拿掉這一句？", "拿掉，等有提款彈窗再加[[5.3]]", "產品"] },
              { cells: ["6", "R8 寫會員充值彈窗的 Upline 改成 Username，但那個彈窗沒有 Upline。是不是指新增代理的彈窗？", "先不改[[5.2#Upline]]", "運營"] },
              { cells: ["7", "R21 寫兩張方案的 Time 改成 Settlement Time，但方案的列表沒有 Time 這一欄，只有 Created Time。是不是多寫了？", "先不改[[13.3]]", "運營"] },
              { cells: ["8", "代理的充值確認句，也用會員那一句新的嗎？運營只在會員的彈窗寫了", "用同一句[[4.2#Confirm if you are deposite to Affiliate agent001?|代理充值的確認句]]", "運營"] },
              { cells: ["9", "新的提示文字寫可以用 phone 搜，現在的搜尋搜得到電話嗎？", "搜得到電話才換提示文字[[2.7#Enter username, name, email or phone|要等的字]]", "後端"] },
              { cells: ["10", "手機版要不要也有麵包屑？現在只有頁名，運營的範圍包含手機版，但沒有另外寫手機版的麵包屑", "手機版維持只有頁名[[2.3]]", "產品"] },
              { cells: ["11", "運營沒有列到的頁，麵包屑開頭用 Location 還是 Home？有投注站投注記錄、密碼管理、下級代理頁", "一起改成 Home，佣金提現除外[[2.3]]", "產品"] },
              { cells: ["12", "試算表裡有 8 筆字玩家網站也在用。直接改，讓玩家網站同一個字也一起變，還是新增一筆只給代理後台用？", "新增一筆只給代理後台用，程式跟著換成新的那一筆[[17.2]]", "產品"] },
            ],
          },
        ],
      },
      {
        no: "15.5",
        title: "參考圖跟表格寫得不一樣",
        blocks: [
          {
            type: "text",
            tag: { label: "待產品確認", tone: "ask" },
            text: "運營文件的表格與參考圖有些地方用字不同。參考做法是全部以表格為準，要用圖上那一個的請運營標出來。",
          },
          {
            type: "table",
            head: ["哪一頁", "表格寫的", "參考圖畫的"],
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
  },
]
