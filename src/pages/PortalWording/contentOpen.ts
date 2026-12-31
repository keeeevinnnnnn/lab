import type { SpecSection } from "@/components/SpecPage/types"

/** 規格內容：要有人回答的題目，一節一個回答的人，題號整章連著編 */
export const PORTAL_WORDING_OPEN: SpecSection = {
  no: "18",
  title: "待確認的題目",
  change: "待確認",
  tone: "ask",
  group: "要回答的題目",
  summary:
    "照誰回答分五節，找錯人請直接說。\n先回這五題：第 1、2、14 題決定三種新語言要翻多少、什麼時候能上；第 4 題，提現的金額照表格改會寫反；第 17 題決定字要放在哪裡改。\n其他題還沒回，不擋沒有疑問的字先做。定了就寫進各節，從這裡拿掉。",
  items: [
    {
      no: "18.1",
      title: "請運營回答",
      blocks: [
        {
          type: "text",
          tag: { label: "待確認", tone: "ask" },
          text: "第 1 到 3 題是語言。第 4 題起，照表格改完，看的人會以為是另一個東西，一題選一個字。",
        },
        {
          type: "table",
          head: ["#", "要回答的問題", "為什麼問", "可以選的"],
          // prettier-ignore
          rows: [
            { cells: ["1", "**三種新語言是整個介面都要翻，對嗎？**", "運營文件開頭寫「界面文案（字段名、按鈕、列名、Before/After 值等）保留英文」。照字面讀，欄名與按鈕都不用翻，譯文大多不用做。我們讀成那份中文文件自己的寫法，不是產品的規則[[1.5#選單、欄名、按鈕、頁籤、提示文字|欄名與按鈕]]", "參考做法：對，欄名與按鈕也要翻"] },
            { cells: ["2", "**三種新語言的譯文誰提供、誰審？**", "Filipino 與 Cebuano 都缺三分之二，Taglish 一筆都沒有。已有的 Cebuano 有幾筆翻錯意思；已有的 Filipino 讀起來像 Taglish，要算哪一種[[1.6#Filipino]]", "參考做法：運營提供並定稿"] },
            { cells: ["3", "原本選中文的人，改版後直接看到英文，要不要先通知？", "中文整個拿掉，他們沒有得選[[1.4#原本選中文]]", "參考做法：直接換成英文，不通知"] },
            { cells: ["4", "**提現的三個金額各要叫什麼？照表格改，前兩個看起來寫反了**", "· 實際出款的金額，運營寫 Requested Amount，意思是申請的[[11.4#Actual Withdrawal Amount]]\n· 會員申請的金額，運營寫 Amount Withdrawn，意思是已經提出去的[[11.4#Withdraw amount]]\n· 提現表單上正要提的金額，運營的表格沒有列到，參考圖畫的是 Withdrawal Amount[[11.5#Withdraw amount]]\n前兩個在出款彈窗與提現確認彈窗是上下兩行，寫反了很容易看錯", "前兩個：\n· 照運營寫的\n· 兩個對調\n· 不改，維持 Actual Withdrawal Amount、Withdraw amount\n第三個：\n· Withdrawal Amount\n· 不改，維持 Withdraw amount"] },
            { cells: ["5", "在線與離線要叫 Activated、Deactivated 嗎？會被當成帳號有沒有啟用。要改的話，會員列表的值也一起換嗎？", "這是會員現在在不在線上[[4.3#會員現在在線上|Online]][[4.3#會員現在不在線上|Offline]]。旁邊另有一欄 Status 才是帳號狀態，停用的帳號那裡就寫 Deactivated，兩欄會出現同一個字。\n會員列表運營只寫了欄名，沒有寫值[[5.1#會員現在在線上|會員列表的 Online]][[5.1#會員現在不在線上|會員列表的 Offline]]", "· 兩頁都換成 Activated、Deactivated（運營寫的）\n· 只換代理的會員頁\n· 不改，維持 Online、Offline"] },
            { cells: ["6", "照表格改完，有三頁會出現兩個一樣的名字，要不要各換掉一個？", "· 代理報表有兩欄 Stake Amount：一欄是投注金額，一欄是已結算的投注金額[[8.1#Stake|電腦版]][[8.1#Bet Amount|手機版明細]][[8.1#Bet Amount (Bet Area)|手機版卡片的投注區]][[8.1#Bet Amount (Settled Area)|手機版卡片的已結算區]]。畫面上有分組標題分得出來，匯出檔沒有，兩欄會一模一樣。會員報表用的是同一筆字，會跟著一起定[[9.1#Stake|會員報表]][[9.1#Bet Amount (Bet Area)|會員報表的手機版卡片]]\n· 會員列表有兩欄帶 Withdrawals：Deposits / Withdrawals 是次數[[5.1#Count of Deposit/Withdrawal|次數]]，後面第二欄的 Withdrawals 是金額[[5.1#Total Withdrawal|金額]]\n· 近期注單有兩個 Bet Type：篩選選的是球種[[14.1#Type|篩選]]，表格那一欄是單式或串關。三方投注記錄的篩選用同一筆字[[14.2#Type|三方投注記錄]]", "· 照運營寫的\n· 換掉其中一個，例如會員列表的金額叫 Withdrawal Amount、近期注單的篩選叫 Game Type"] },
            { cells: ["7", "抽進獎池的金額要叫 Jackpot Withdrawal Amount 嗎？會被當成有人提款", "格子裡是從每筆投注預抽進獎池的金額[[8.2#Third-party Jackpot Contribution|代理報表]]。會員報表用的是同一筆字，會跟著一起定[[9.2#Jackpot Rebate|會員報表]]", "· Jackpot Withdrawal Amount（運營寫的）\n· Third-party Jackpot Contribution（現在的字）"] },
            { cells: ["8", "會員人數要叫 Member ID 嗎？", "格子裡是下注的會員人數。線上的中文也寫成「會員編號」，跟內容對不上[[8.2#Membership Number]]", "· Member ID（運營寫的）\n· Membership Number（現在的字）\n· Player Count（參考圖在體育報表頁籤畫的）"] },
            { cells: ["9", "已結算的注單數要叫 Single Bets 嗎？會被當成單注", "格子裡是所有已結算的注單筆數[[8.1#Number of Bets]]", "· Single Bets（運營寫的）\n· Number of Bets（現在的字）\n· Settled Bets/Count（會員報表用的）"] },
            { cells: ["10", "代理報表的兩欄輸贏刪掉「含、不含返水」，看得出數字為什麼不同嗎？", "一欄不含返水[[8.1#Member Win/Loss (excl. rebate)|Member Win/Loss]]，一欄含返水[[8.1#Actual Win/Loss (incl. rebate)|Actual Win/Loss]]，同一列兩個數字會不一樣。會員報表的手機版用的是同一筆字，會跟著一起定[[9.1#Win/Lose (no rebate)|會員報表的手機版]]", "· Member Win/Loss、Actual Win/Loss（運營寫的）\n· 後面留著 (excl. rebate)、(incl. rebate)（現在的字）"] },
            { cells: ["11", "更新時間要叫 Settled Time 嗎？運營自己也標了待確認", "格子裡是注單最後更新的時間，不一定是結算[[14.2#Update time]]", "· Settled Time（運營寫的）\n· Update time（現在的字）\n· Last Modified（參考圖畫的）"] },
            { cells: ["12", "代理自己的可用額度要叫 Current Balance 嗎？會被當成這位會員的餘額", "這是正在操作的代理自己還能用的額度[[5.2#Credit Balance: 0]]。Current Balance 現在是會員列表上會員的餘額，這次改叫 Balance，同一個詞換了意思。\n代理的充值彈窗、充值表單、個人中心也叫 Credit Balance，運營沒有寫要改，先維持", "· Current Balance（運營寫的）\n· Credit Balance（現在的字，運營在個人中心也用這個）\n· Available Balance（參考圖畫的）"] },
            { cells: ["13", "整線停用的帳號，狀態要叫什麼？", "停用有兩種：只停這個帳號，跟連他底下整條線一起停。運營只寫了前一種改叫 Deactivated，整線停用現在顯示 DisabledAll，表格沒有列到[[4.1#整線停用|代理列表]][[4.3#整線停用|代理的會員頁]][[5.1#整線停用|會員列表]]", "· Deactivated All\n· 不改，維持 DisabledAll"] },
          ],
        },
      ],
    },
    {
      no: "18.2",
      title: "請產品回答",
      blocks: [
        {
          type: "text",
          tag: { label: "待確認", tone: "ask" },
          text: "",
        },
        {
          type: "table",
          head: ["#", "要回答的問題", "為什麼問", "可以選的"],
          // prettier-ignore
          rows: [
            { cells: ["14", "**換英文、拿掉中文、加三種新語言，要同一天上線嗎？譯文沒補齊可以先上嗎？**", "· 換英文不用等譯文。綁在一起，英文就要等到三種語言都翻完[[2.6]]\n· 沒有譯文的字顯示英文，畫面會兩種語言混在一起[[1.6]]", "參考做法：\n· 換英文先上\n· 一種語言全部補齊才放進清單\n· 拿掉中文跟第一種新語言同一天，不然語言清單只剩英文一個"] },
            { cells: ["15", "登入頁的語言下拉要留著嗎？留著的話，手機版那顆鈕拿掉國旗後顯示什麼？", "運營的話有兩種讀法：附的截圖就是登入頁這顆下拉，寫的是拿掉國旗；切換的地方卻只寫了 Account 選單，還沒登入的人看不到。\n手機版那顆鈕裡只有一面國旗，拿掉就空了[[1.2]]", "參考做法：留著下拉，拿掉國旗。手機版換成地球圖示，跟運營的參考圖一樣"] },
            { cells: ["16", "管理後台（BO）由誰改、什麼時候改？同一套程式的其他平台也一起改嗎？", "· 運營的範圍表寫 BO 也要改，但沒有列出要改哪些字，我們只看過代理後台的程式\n· 這套程式現在有四個平台在用[[1.1]]", "參考做法：\n· BO 的規則照這份，要改的字另外列、另外排\n· 四個平台一起改"] },
          ],
        },
      ],
    },
    {
      no: "18.3",
      title: "請試算表管理者回答",
      blocks: [
        {
          type: "text",
          tag: { label: "待確認", tone: "ask" },
          text: "",
        },
        {
          type: "table",
          head: ["#", "要回答的問題", "為什麼問", "可以選的"],
          // prettier-ignore
          rows: [
            { cells: ["17", "**可以在同一份試算表開一個代理後台專用的新分頁嗎？原有的分頁也多一欄 Taglish，可以嗎？**", "· 代理後台有 578 筆字只放在前端的檔案裡，三種譯文沒有地方填，改一個字也要工程師動手[[15.1]]\n· 有些字跟玩家網站共用同一筆。在新分頁另外放一筆，玩家網站才不會跟著變[[16.2]][[16.3]]\n· 試算表裡已經有一個舊的代理後台分頁，英文多半對不上，也沒有 Cebuano，不沿用", "· 參考做法：可以。欄位照原有的分頁，再加一欄 Taglish；四個平台共用這一個分頁\n· 不行，或還沒開好就要先換英文：照舊直接改前端的檔，清單不變"] },
          ],
        },
      ],
    },
    {
      no: "18.4",
      title: "請後端回答",
      blocks: [
        {
          type: "text",
          tag: { label: "待確認", tone: "ask" },
          text: "",
        },
        {
          type: "table",
          head: ["#", "要回答的問題", "為什麼問", "可以選的"],
          // prettier-ignore
          rows: [
            { cells: ["18", "後端給的字，三種新語言由誰翻？角色權限裡的選單名稱，英文也一起改嗎？", "· 成功失敗的訊息、球種玩法、權限裡的選單名稱都是後端給的，前端改不到[[1.5#成功與失敗的訊息]]\n· 選單改名後，權限那一頁不跟著改，同一頁會有兩種叫法[[12.2]]", "參考做法：\n· 後端補譯文，沒有的回英文\n· 選單名稱一起改"] },
            { cells: ["19", "充值記錄有兩個數字，實際上算的是什麼？", "· Deposit Count 是人數還是次數：線上的中文寫的是充值總人數，新字讀起來是次數[[11.1#Total number of top-ups]]\n· Fee Amount 是手續費還是優惠：欄名寫手續費，接口的說明寫的是返利[[11.1#Transaction Amount/Fee]]", "是次數、是手續費：照運營寫的。\n不是的話，請運營換一個字，或維持現在的字"] },
          ],
        },
      ],
    },
    {
      no: "18.5",
      title: "請前端工程回答",
      blocks: [
        {
          type: "text",
          tag: { label: "待確認", tone: "ask" },
          text: "",
        },
        {
          type: "table",
          head: ["#", "要回答的問題", "為什麼問", "可以選的"],
          // prettier-ignore
          rows: [
            { cells: ["20", "手機版卡片有兩格的數字跟名稱對不上，要改數字嗎？", "現在就是這樣，不是這次換字造成的：\n· 代理報表的體育報表：名稱是 Win/Lose (no rebate)，不含返水，放的是含返水的數字[[8.1]]\n· 三方投注記錄：名稱是 Stake，放的是有效投注，旁邊那一格才叫 Valid bet amount[[14.2]]。投注站投注記錄也一樣", "參考做法：改放對的數字，名稱照清單換，不用等這一題"] },
          ],
        },
      ],
    },
  ],
}
