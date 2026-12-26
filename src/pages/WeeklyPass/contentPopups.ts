import type { WeeklyPassSceneKey } from "./types"
import type { SpecSection } from "@/components/SpecPage/types"

/** 規格內容：前台的彈窗 */
export const WEEKLY_PASS_POPUPS: SpecSection<WeeklyPassSceneKey>[] = [
  {
    no: "4.5",
    title: "彈窗",
    change: "調整",
    group: "前端",
    scene: "popDaily",
    summary:
      "本期要做，樣式以設計稿為準。v3 周卡前台有 **4 個彈窗**；示意畫面是我們設計的初稿，請美術出圖。",
    items: [
      {
        no: "4.5",
        title: "四個彈窗",
        blocks: [
          {
            type: "table",
            head: ["彈窗", "什麼時候彈", "出現位置"],
            // prettier-ignore
            rows: [
              { cells: ["[[=4.5.1]]、[[=4.5.2]] 每日獎勵彈窗（Day 1～6、Day 7）", "簽到獎勵入賬（Day 1 買卡成功；Day 2～7 當天第一次登錄）", "首頁，畫面中間"], scene: "popDaily" },
              { cells: ["[[=4.5.3]] 任務獎勵頂部彈窗", "任務獎勵入賬（完成當天任務）", "首頁，畫面最上方"], scene: "toastTask" },
              { cells: ["[[=4.5.4]] 離開提醒彈窗", "從周卡購買頁進充值頁，沒付款就要離開", "充值頁"], scene: "payLeave" },
              { cells: ["[[=4.5.5]] Rules Modal", "點右上角 Rules", "購買頁、持卡頁"], scene: "rules" },
            ],
          },
          {
            type: "text",
            text: "其他既有彈窗不再出現：Claim Popup、Buy Confirm Modal、Insufficient Funds Modal。",
          },
        ],
      },
      {
        no: "4.5.0",
        title: "兩個獎勵彈窗的共同規則",
        blocks: [
          {
            type: "text",
            text: "每日獎勵彈窗、任務獎勵頂部彈窗都照這幾條，4.5.1～4.5.3 不再重複寫。",
          },
          {
            type: "table",
            head: ["項目", "規則"],
            // prettier-ignore
            rows: [
              { cells: ["在哪裡彈", "**只在首頁**，會員要已登錄。"], scene: "popDaily" },
              { cells: ["獎勵入賬時不在首頁", "會員在別的頁面（持卡頁、充值頁、遊戲頁、我的…）→ 先不彈，等他進到首頁再彈。"] },
              { cells: ["當天都沒進首頁", "隔天不補彈。"] },
              { cells: ["彈幾次", "一筆獎勵只彈一次，關掉就不再彈。"] },
              { cells: ["不彈的情況", "周卡到期、活動被手動關閉。"] },
              { cells: ["兩個同時要彈", "兩個都彈，一起出現：每日獎勵彈窗在畫面中間，頂部彈窗在畫面最上方，互不遮擋。\n例：Day 1 買卡那筆充值同時完成了當天任務。"], scene: "popDay1" },
            ],
          },
        ],
      },
      {
        no: "4.5.1",
        title: "每日獎勵彈窗 — Day 1～6",
        blocks: [
          {
            type: "text",
            text: "會員今天的簽到獎勵入賬了，在首頁中間彈出這個彈窗告訴他。\n它取代線上既有的「自動領取彈窗」：內容照既有，樣式換成新版面。",
          },
          {
            type: "table",
            head: ["項目", "規則"],
            // prettier-ignore
            rows: [
              { cells: ["什麼時候彈", "簽到獎勵入賬的時候：\n· Day 1：買卡成功。這時會員在持卡頁，所以要等他進到首頁才彈。\n· Day 2～6：當天第一次登錄。"], scene: "popDaily" },
              { cells: ["不彈的情況", "當天沒登錄：沒有簽到獎勵，不彈。"] },
              { cells: ["獎勵怎麼寫", "寫法、圖示照購買頁的顯示規則[[4.2.2#獎勵怎麼寫|獎勵怎麼寫、獎勵圖示]]。\n名稱換行時，右邊的 ✓ Credited、按鈕大小不變。"], scene: "popLongName" },
              { cells: ["特殊情況", "Day 1 買卡那筆充值，同時完成了當天任務（Day 1 是充值任務，而且門檻不高於充值要求時會發生）：\n· 「今天的任務」右邊不放按鈕，改放綠色 ✓ Credited。\n· 任務獎勵頂部彈窗一起出現。[[4.5.0#兩個同時要彈]]"], scene: "popDay1" },
            ],
          },
          {
            type: "template",
            lead: "畫面內容，由上到下",
            lines: [
              "標題：Day {第幾天} Daily Reward Successfully Claimed",
              "說明：Your daily reward has been automatically credited to your account",
              "天數列：1～7 七格，長相同持卡頁，不能點",
              "簽到獎勵：{獎勵圖示}＋Check-in Rewards＋{今天的簽到獎勵}；右邊綠色 ✓ Credited",
              "今天的任務：{獎勵圖示}＋{任務說明}＋{任務獎勵}；右邊是{任務按鈕}",
              "主按鈕：Details（PM 草擬），取代既有的 Confirm",
            ],
            // prettier-ignore
            vars: [
              { names: ["第幾天"], text: "今天是周卡的第幾天。標題與說明照既有。" },
              { names: ["任務按鈕"], text: "充值任務放 Deposit、投注任務放 Play Now。" },
            ],
            example:
              "Day 4 Daily Reward Successfully Claimed ／ Check-in Rewards ₱100 E-Credits ✓ Credited ／ Daily Task: Deposit ≥ ₱200，Star Spins，Deposit",
            foot: "天數列每一格的樣子照持卡頁的天數列。[[4.4.1#天數列]]",
          },
          {
            type: "table",
            head: ["點了之後", "結果"],
            // prettier-ignore
            rows: [
              { cells: ["Details", "關閉彈窗，去周卡活動頁（持卡頁）。[[4.4]]"], scene: "pass" },
              { cells: ["✕", "關閉彈窗，留在首頁。"], scene: "home" },
              { cells: ["Deposit", "關閉彈窗，去充值頁。"] },
              { cells: ["Play Now", "關閉彈窗，導至首頁熱門。"] },
            ],
          },
        ],
      },
      {
        no: "4.5.2",
        title: "每日獎勵彈窗 — Day 7",
        blocks: [
          {
            type: "text",
            text: "Day 7 的每日獎勵彈窗。內容照 Day 1～6 的每日獎勵彈窗[[4.5.1]]，只多了兩個大獎的顯示，差在兩塊：彈窗上方、「今天的任務」那一格。這一節只寫這兩塊。\n什麼時候彈：Day 7 當天第一次登錄。",
          },
          {
            type: "text",
            tag: { label: "先知道", tone: "bright" },
            text: "Day 7 登錄的這一刻，兩個大獎的狀況不一樣：\n· 簽到大獎：已經知道有沒有拿到。7 天每天都登錄＝拿到，這時入賬。\n· 任務大獎：還不知道。要等會員完成 Day 7 的任務才有結果。\n所以彈窗只會顯示「拿到的簽到大獎」和「還有機會的任務大獎」。",
          },
          {
            type: "table",
            head: ["情況", "彈窗怎麼變"],
            // prettier-ignore
            rows: [
              { cells: ["拿到簽到大獎", "彈窗上方整塊換成：\n· 金橘色底＋獎盃圖示。\n· 標題：You earned the Check-in Grand Prize!（PM 草擬）\n· 一張金色的卡：簽到大獎的獎勵圖示＋Check-in Grand Prize＋獎勵內容。卡上不放 ✓ Credited、不放按鈕。\n不顯示 Day 1～6 彈窗的那句「說明」。[[4.5.1]]"], scene: "pop7Checkin" },
              { cells: ["沒拿到簽到大獎", "彈窗上方照 Day 1～6 的彈窗：標題、說明都不變。[[4.5.1]]"], scene: "pop7None" },
              { cells: ["任務大獎還有機會\n前 6 天任務都完成", "「今天的任務」換成一個金色框，裡面兩行：\n· 上行：今天的任務，內容照 Day 1～6 的彈窗[[4.5.1]]（含右邊的任務按鈕）。\n· 下行：任務大獎的獎勵圖示＋Task Grand Prize＋任務大獎的獎勵內容。\n兩行各放自己的獎勵圖示（任務獎勵、任務大獎可以是不同的獎勵類型）。"], scene: "pop7Task" },
              { cells: ["任務大獎沒機會了\n前 6 天有一天沒完成", "「今天的任務」照 Day 1～6 的彈窗[[4.5.1]]，不顯示任務大獎。"], scene: "pop7None" },
            ],
          },
          {
            type: "text",
            text: "撥撥看四種畫面：",
          },
          {
            type: "switches",
            // prettier-ignore
            items: [
              { label: "簽到大獎", options: ["拿到（7 天都登錄）", "沒拿到（例：Day 2 沒登錄）"] },
              { label: "任務大獎", options: ["還有機會（前 6 天都完成）", "沒機會了（例：Day 3 沒做）"] },
            ],
            // prettier-ignore
            cases: [
              { when: [0, 0], text: "金橘色上方＋金色框。", scene: "pop7Both" },
              { when: [0, 1], text: "金橘色上方。", scene: "pop7Checkin" },
              { when: [1, 0], text: "金色框。", scene: "pop7Task" },
              { when: [1, 1], text: "兩塊都照 Day 1～6 的彈窗。[[4.5.1]]", scene: "pop7None" },
            ],
          },
        ],
      },
      {
        no: "4.5.3",
        title: "任務獎勵頂部彈窗",
        blocks: [
          {
            type: "text",
            text: "會員完成當天任務、任務獎勵入賬了，在首頁最上方出現這一條告訴他。Day 1～7 的任務獎勵都用它。\n沿用線上既有的頂部彈窗，樣式、位置照既有；只改標了「v3 調整」的三處。",
          },
          {
            type: "table",
            head: ["項目", "規則"],
            // prettier-ignore
            rows: [
              { cells: ["什麼時候彈", "完成當天任務、任務獎勵入賬的時候。"], scene: "toastTask" },
              { cells: ["在哪裡彈（v3 調整）", "照兩個獎勵彈窗的共同規則[[4.5.0#在哪裡彈]]。既有是每一頁都彈。"] },
              { cells: ["圖示", "這次任務獎勵的獎勵圖示。[[4.2.2#獎勵圖示]]"] },
              { cells: ["標題", "Weekly Card Task Completed!（照既有）"] },
              { cells: ["說明（v3 調整）", "Today's task is complete! {任務獎勵} have been credited to your account.\n既有的句尾是 is ready to claim.；v3 獎勵自動入賬，所以換成上面這句。太長就換行。"], scene: "toastTask" },
              { cells: ["Day 7 拿到任務大獎", "7 天每天都完成任務時，說明換成：\nToday's task is complete! {任務獎勵} plus the Task Grand Prize of {任務大獎} have been credited to your account."], scene: "toastGrand" },
              { cells: ["大括號裡放什麼", "{任務獎勵}、{任務大獎} 都照獎勵寫法。[[4.2.2#獎勵怎麼寫]]"] },
              { cells: ["怎麼關（v3 調整）", "停留 3 秒後自動消失；會員也可以提前點 ✕ 關閉。"] },
            ],
          },
        ],
      },
      {
        no: "4.5.4",
        title: "離開提醒彈窗",
        blocks: [
          {
            type: "text",
            text: "會員從周卡購買頁進了充值頁，還沒付款就要離開，彈這個彈窗問他要不要留下來。\n它取代線上既有的「存款頁面彈窗」。",
          },
          {
            type: "table",
            head: ["項目", "規則"],
            // prettier-ignore
            rows: [
              { cells: ["什麼時候彈", "從周卡購買頁進充值頁[[4.3]]之後，點左上角返回，或按手機的返回鍵。\n每次離開都彈，沒有「Don't Show Again Today」。"], scene: "payLeave" },
              { cells: ["不彈的情況", "· 充值頁不是從周卡購買頁進來的。\n· 已經按了 Submit、進入付款流程。"] },
              { cells: ["畫面內容，由上到下", "· 標題：Wait! Don't miss your rewards!\n· 說明：Get your VIP {等級} Pass now for 7 days of daily rewards, plus grand prizes on Day 7.\n· 兩個七日大獎：Check-in Grand Prize、Task Grand Prize，各帶會員自己 VIP 等級配的大獎內容（跟購買頁同一份）。\n· 主按鈕：Continue Deposit\n· 右上角 ✕。\n不顯示活動期間、7 天獎勵總量。"], scene: "payLeave" },
              { cells: ["點 Continue Deposit", "關閉彈窗，留在充值頁，選的渠道不變。"], scene: "pay" },
              { cells: ["點 ✕", "關閉彈窗，回到購買頁（沒有加入周卡）。"], scene: "buy" },
            ],
          },
        ],
      },
      {
        no: "4.5.5",
        title: "Rules Modal",
        blocks: [
          {
            type: "text",
            text: "會員看活動條文的彈窗。樣式、交互照既有。",
          },
          {
            type: "table",
            head: ["項目", "規則"],
            // prettier-ignore
            rows: [
              { cells: ["什麼時候彈", "在購買頁、持卡頁點右上角 Rules。兩頁開的是同一個。"], scene: "rules" },
              { cells: ["畫面內容", "標題 Terms and Conditions。\n條文會整份換新，內容以設計稿為準（示意畫面上的條文是示意）。"], scene: "rules" },
            ],
          },
        ],
      },
    ],
  },
]
