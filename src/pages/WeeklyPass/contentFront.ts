import type { WeeklyPassSceneKey } from "./types"
import type { SpecSection } from "@/components/SpecPage/types"

/** 規格內容：前台的入口、購買頁、充值頁、持卡頁 */
export const WEEKLY_PASS_FRONT: SpecSection<WeeklyPassSceneKey>[] = [
  {
    no: "4.1",
    title: "活動入口與提醒",
    change: "調整",
    group: "前端",
    scene: "buy",
    summary:
      "**入口位置、首頁浮窗本身（圖片、位置、點擊）無調整**；紅點全部拿掉，沒購買的會員改發站內信。",
    items: [
      {
        no: "4.1",
        title: "點活動入口後去哪",
        blocks: [
          {
            type: "table",
            head: ["情況", "點活動入口後"],
            // prettier-ignore
            rows: [
              { cells: ["沒有持卡", "進購買頁。[[4.2]]"], scene: "buy" },
              { cells: ["持卡中", "進持卡頁，進不了購買頁。[[4.4]]"], scene: "pass" },
              { cells: ["沒登錄", "跳去登錄，登錄後回活動頁。"] },
              { cells: ["不符合參與條件\n（VIP 等級不在參與對象裡、後台要求已驗證手機號但沒驗證…）", "照既有「不符合參與對象」處理，不另外做。"] },
            ],
          },
        ],
      },
      {
        no: "4.1.1",
        title: "提醒方式",
        blocks: [
          {
            type: "table",
            head: ["提醒", "既有", "v3"],
            // prettier-ignore
            rows: [
              { cells: ["未購買用戶：\n購買提醒", "紅點 3 處：首頁浮窗、活動入口卡片、購買頁 Prime Tab。", "紅點全部拿掉。\n**改發站內信**提醒。[[4.1.2]]"], scene: "msg" },
              { cells: ["已購買用戶：\n獎勵領取提醒", "紅點 1 處：持卡的卡片 Tab。", "紅點拿掉。\n**獎勵自動入賬，不另外提醒**。"], scene: "pass" },
            ],
          },
        ],
      },
      {
        no: "4.1.2",
        title: "未購買的站內信提醒（v3 新增）",
        blocks: [
          {
            type: "table",
            head: ["項目", "規則"],
            // prettier-ignore
            rows: [
              { cells: ["會員看到什麼", "消息中心收到一封站內信，提醒有周卡活動可以參加。"], scene: "msg" },
              { cells: ["標題、內容、按鈕", "讀後台「消息推送 › 活動消息」的配置。[[2.8.1#消息標題#消息內容#按鈕跳轉鏈接|三個欄位]]"], scene: "admMsg" },
              { cells: ["點消息的按鈕", "跳到後台配的鏈接（周卡活動頁 → 沒持卡進購買頁[[4.1#沒有持卡]]）；後台沒填鏈接就沒有按鈕。"], scene: "buy" },
              { cells: ["發給誰、什麼時候發", "照後台消息推送的發送規則。[[2.8.2]]"] },
            ],
          },
        ],
      },
    ],
  },
  {
    no: "4.2",
    title: "購買頁",
    change: "調整",
    group: "前端",
    scene: "buy",
    summary: "整頁換新版面，樣式以設計稿為準。",
    items: [
      {
        no: "4.2",
        title: "誰看到這一頁",
        blocks: [
          {
            type: "text",
            text: "沒有持卡的會員看到這一頁，只顯示**會員自己 VIP 等級**的方案。",
          },
        ],
      },
      {
        no: "4.2.1",
        title: "畫面由上到下",
        blocks: [
          {
            type: "table",
            head: ["區塊", "顯示什麼"],
            // prettier-ignore
            rows: [
              { cells: ["頂部 Banner", "WEEKLY BONUS PASS、Rewards All Week!\n三步驟：Deposit » Activate Your 7-Day Pass » Get Daily Rewards\n右上角 Rules。不顯示活動時間。"], scene: "buyBanner" },
              { cells: ["方案卡", "VIP {等級}、Deposit ₱{充值要求}\nActivate the Weekly Bonus Pass and enjoy 7 days of daily rewards.\n按鈕 Get Pass。不顯示扣除金額。"], scene: "buyPlan" },
              { cells: ["7 天獎勵預覽", "7-Day Rewards：Day 1～7 各一格，每格兩行。\n· Check-in Rewards＋那天的簽到獎勵\n· Daily Task Rewards＋那天的額外獎勵"], scene: "buyPreview" },
              { cells: ["Day 7 大獎", "Day 7 Grand Prizes：左 Check-in＋簽到大獎，右 Tasks＋任務大獎。"], scene: "buyGrand" },
              { cells: ["GENERAL MECHANICS", "頁面最下面。位置、樣式照既有，條文以設計稿為準（購買頁、持卡頁同一份）。設計稿上的「Rules ›」一行與流水那句不做。\n兩處讀後台：\n· 活動時間：活動的開始、結束時間，格式 MM/DD/YYYY HH:mm:ss - MM/DD/YYYY HH:mm:ss。\n· 流水倍數：讀「彩金所需流水倍數」；沒填或填 0，整條不顯示。"], scene: "buyMechanics" },
            ],
          },
        ],
      },
      {
        no: "4.2.2",
        title: "顯示規則",
        blocks: [
          {
            type: "table",
            head: ["情況", "畫面怎麼變"],
            // prettier-ignore
            rows: [
              { cells: ["獎勵怎麼寫", "彩金 → ₱100 E-Credits\n積分 → 100 Points\n券類（免費旋轉、優惠券、免費投注）→ 只寫券名稱，不寫數量\n名稱太長就換行，不截斷。"], scene: "passLongName" },
              { cells: ["獎勵圖示", "照獎勵類型放圖示，共 5 種：彩金、積分、免費旋轉、優惠券、免費投注。\n前台所有顯示獎勵的地方都用這一套（購買頁、持卡頁、各彈窗）。"] },
              { cells: ["點 Get Pass", "跳到充值頁。[[4.3]]"], scene: "pay" },
              { cells: ["點右上角 Rules", "打開 Rules Modal（Terms and Conditions）。[[4.5.5]]"], scene: "rules" },
            ],
          },
        ],
      },
    ],
  },
  {
    no: "4.3",
    title: "充值頁",
    change: "調整",
    group: "前端",
    scene: "pay",
    summary:
      "既有的充值頁（存款頁），從周卡購買頁點 Get Pass 進來時**只留充值渠道**，金額固定為充值要求；會員選渠道、付款，充值成功就拿到周卡。\n只有從周卡購買頁點 Get Pass 進來才是這個樣子；從其他入口進充值頁照既有，不受影響。",
    items: [
      {
        no: "4.3",
        title: "一句話",
        blocks: [
          {
            type: "text",
            text: "從這裡進來的充值頁**只顯示充值渠道**；只顯示充值金額，不顯示扣除金額。[[3.1]]",
          },
        ],
      },
      {
        no: "4.3.1",
        title: "畫面顯示什麼",
        blocks: [
          {
            type: "matrix",
            head: ["充值頁的區塊", "從周卡購買頁進來"],
            // prettier-ignore
            rows: [
              { label: "頂部欄、公告、餘額", scene: "pay", cells: [["on", "顯示", "照既有。"]] },
              { label: "Payment Methods 充值渠道", scene: "pay", cells: [["on", "顯示", "分類頁籤、渠道、圖示、排序都照充值頁既有：會員平常看得到的全部顯示。單筆限額不包含「充值要求」金額的渠道不顯示。沒有任何渠道可以顯示時，照充值頁既有處理。"]] },
              { label: "渠道要填的資料（例 Account、Email）", scene: "pay", cells: [["on", "顯示", "選了渠道後要填的欄位照既有，依渠道不同。"]] },
              { label: "渠道上的優惠角標（例 1% Bonus）", scene: "pay", cells: [["off", "不顯示", "銀行、渠道自己的優惠都不顯示。"]] },
              { label: "Promotions 優惠券", scene: "pay", cells: [["off", "不顯示", "整塊不顯示，包含 View More Offers。"]] },
              { label: "每日存款活動橫幅（小金條）", scene: "pay", cells: [["off", "不顯示", "餘額下方的每日存款活動橫幅不顯示。"]] },
              { label: "Payment Amount 快捷金額按鈕", scene: "pay", cells: [["off", "不顯示", "+ 10、+ 50… 這一排按鈕和上面的百分比角標都不顯示。"]] },
              { label: "Payment Amount 金額", scene: "pay", cells: [["on", "顯示", "固定帶入 ₱{充值要求}，不能改。下方的試算條 You Will Receive An Extra… 不顯示。"]] },
              { label: "Submit 按鈕", scene: "pay", cells: [["on", "顯示", "照既有。"]] },
            ],
          },
        ],
      },
      {
        no: "4.3.2",
        title: "交互",
        blocks: [
          {
            type: "table",
            head: ["操作", "畫面怎麼變"],
            // prettier-ignore
            rows: [
              { cells: ["點充值渠道", "照既有充值渠道邏輯。"] },
              { cells: ["點 Submit", "用選中的渠道發起一筆 ₱{充值要求} 的充值；之後的付款流程照充值頁既有。"] },
              { cells: ["點右上角 Record", "照既有進記錄頁。從記錄頁返回，還是這個充值頁（只留充值渠道、金額固定），不會變回一般的充值頁。"] },
              { cells: ["點左上角返回\n（含手機的返回鍵）", "先彈離開提醒彈窗。[[4.5.4]]"], scene: "payLeave" },
            ],
          },
        ],
      },
      {
        no: "4.3.3",
        title: "付款之後",
        blocks: [
          {
            type: "table",
            head: ["結果", "畫面怎麼變"],
            // prettier-ignore
            rows: [
              { cells: ["充值成功入賬", "周卡激活，活動頁變成持卡頁[[4.4]]；Day 1 簽到獎勵入賬；每日獎勵彈窗等會員進到首頁時才彈[[4.5.1#什麼時候彈]]。\n扣款照「拿到周卡」的規則。[[3.1]]"], scene: "passDay1" },
              { cells: ["支付中（結果還沒回來）", "購買頁的按鈕變成 Processing…（PM 草擬）、不能按。\n結果回來後自動變成持卡頁，或恢復可按。"], scene: "buyProcessing" },
              { cells: ["充值失敗、會員取消付款", "回到購買頁，沿用存款頁既有的失敗提示。"], scene: "buy" },
            ],
          },
        ],
      },
    ],
  },
  {
    no: "4.4",
    title: "持卡頁",
    change: "調整",
    group: "前端",
    scene: "pass",
    summary: "整頁換新版面，樣式以設計稿為準。",
    items: [
      {
        no: "4.4",
        title: "誰看到這一頁",
        blocks: [
          {
            type: "text",
            text: "持卡中的會員看到這一頁，只有這一套版面。\n獎勵達標後自動入賬，卡上直接顯示 ✓ Credited。",
          },
        ],
      },
      {
        no: "4.4.1",
        title: "畫面由上到下",
        blocks: [
          {
            type: "table",
            head: ["區塊", "顯示什麼"],
            // prettier-ignore
            rows: [
              { cells: ["頂部 Banner", "跟購買頁的頂部 Banner 同一份。[[4.2.1#頂部 Banner]]"], scene: "passBanner" },
              { cells: ["卡片信息", "皇冠圖示＋標題 VIP {等級} Pass（買卡時的等級）。\n不顯示 Day {今天第幾天} of 7（今天第幾天看下面的天數列），也不放說明句。"], scene: "passInfo" },
              { cells: ["Day 7 大獎", "放在卡片信息下面、天數列上面。標題 Day 7 Grand Prizes，下面左右兩格：\n· 左格：簽到大獎的獎勵圖示＋Check-in Grand Prize＋獎勵內容＋{已簽到天數} / 7。\n· 右格：任務大獎的獎勵圖示＋Task Grand Prize＋獎勵內容＋{已完成任務天數} / 7。\n完成了才算：今天登錄了，簽到那一格就算今天；今天的任務完成了，任務那一格才加 1。例第 4 天、今天任務還沒完成：簽到 4 / 7、任務 3 / 7；任務完成後變 4 / 7。\n不放說明句、不放進度條。獎勵內容照獎勵寫法[[4.2.2#獎勵怎麼寫]]。\n拿不到大獎時這兩格的顯示另有規則。[[4.4.2]]"], scene: "passGrand" },
              { cells: ["天數列", "1～7 七格排成兩排（上排 1～4，下排 5、6、7，Day 7 那格較寬），每格一種狀態（樣式重新設計，請美術出圖）：\n· 簽到、任務都完成：數字＋綠色 ✓。\n· 沒拿齊（那天沒登錄，或任務沒完成）：只有這一種樣式，底色跟都完成的那一種一樣（藍色），數字下面換成橘色 !，不打綠勾。\n· 今天：藍底放大＋TODAY。\n· 還沒到：淡色，只有數字，不放鎖頭（可以點進去看）。\n· Day 7 還沒到：金色＋獎盃，表示這一天有大獎。\n**7 格都可以點**[[4.4.3#點過去的天數#點錯過的那天#點還沒到的天數#看別天時|點天數的幾列]]。**正在看的那一格**：橘色外框、往上浮，下面一個小箭頭指向簽到卡；今天那格照樣寫 TODAY，但不放大。"], scene: "passDays" },
              { cells: ["簽到卡", "只有三樣，卡上不放說明小字：\n· 獎勵圖示。\n· 名稱 Check-in Rewards＋今天的簽到獎勵，例 ₱100 E-Credits。\n· 右邊結果：綠色 ✓ Credited。"], scene: "passCheckin" },
              { cells: ["任務卡", "外框、圖示、按鈕位置跟簽到卡同一種樣式，下面多一行任務：\n· 獎勵圖示。\n· 名稱 Daily Task Rewards＋今天的任務獎勵，例 100 Points。\n· 右邊按鈕照既有[[4.4.3#任務卡按鈕：充值任務沒完成|任務卡按鈕]]。\n· 任務：照既有寫出當天任務 Daily Task: Deposit ≥ ₱{金額}／Daily Task: Bet ≥ ₱{金額}，右邊 ₱{已累計} / ₱{任務條件}。\n· 進度條。\n運營設計圖上的 Complete tasks to get daily rewards.、₱{還差多少} to go 不用。"], scene: "passTask" },
              { cells: ["GENERAL MECHANICS", "頁面最下面嵌入 General Mechanics 文字區塊，條文跟購買頁同一份。[[4.2.1#GENERAL MECHANICS]]"], scene: "passMechanics" },
            ],
          },
        ],
      },
      {
        no: "4.4.2",
        title: "Day 7 大獎兩格怎麼顯示",
        blocks: [
          {
            type: "text",
            text: "兩格各自判斷。拿不到的那一格不隱藏：整格變灰，{n} / 7 換成灰色 Missed（PM 草擬）。版面不變，簽到卡、任務卡不受影響。",
          },
          {
            type: "switches",
            // prettier-ignore
            items: [
              { label: "簽到，到今天為止", options: ["每天都簽到", "過去有一天沒簽到（例：Day 2 沒登錄）"] },
              { label: "任務，今天以前", options: ["每天都完成", "過去有一天沒完成（例：Day 3 沒做）"] },
            ],
            // prettier-ignore
            cases: [
              { when: [0, 0], text: "簽到大獎那一格 {n} / 7，任務大獎那一格 {n} / 7。", scene: "pass" },
              { when: [0, 1], text: "簽到大獎那一格 {n} / 7，任務大獎那一格變灰＋Missed。", scene: "passMissTask" },
              { when: [1, 0], text: "簽到大獎那一格變灰＋Missed，任務大獎那一格 {n} / 7。", scene: "passMissCheckin" },
              { when: [1, 1], text: "兩格都變灰＋Missed。", scene: "passMissBoth" },
            ],
          },
          {
            type: "notes",
            items: [
              "{n}＝已簽到天數／已完成任務天數。[[4.4.1#Day 7 大獎]]",
              "「過去」＝今天以前的天數；今天的任務還沒完成不算拿不到，只是今天還沒算進數字。",
            ],
          },
          {
            type: "table",
            head: ["情況", "畫面"],
            // prettier-ignore
            rows: [
              { cells: ["Day 7 大獎入賬後", "那一格的 {n} / 7 換成綠色 ✓ Credited（已領取）。"], scene: "passGrandIn" },
            ],
          },
        ],
      },
      {
        no: "4.4.3",
        title: "其他顯示規則",
        blocks: [
          {
            type: "text",
            text: "這一節的畫面，運營文件沒有圖，是我們設計的。",
          },
          {
            type: "table",
            head: ["情況", "畫面怎麼變"],
            // prettier-ignore
            rows: [
              { cells: ["任務卡按鈕：充值任務沒完成", "照既有，只換成新版面的樣式：Deposit，點了到充值頁。"], scene: "pass" },
              { cells: ["任務卡按鈕：投注任務沒完成", "Play Now，點了到首頁熱門。"], scene: "passBet" },
              { cells: ["任務卡按鈕：任務完成", "沒有按鈕，換成入賬結果。[[4.4.3#今天的任務完成後]]"], scene: "passTaskDone" },
              { cells: ["今天的任務完成後", "右邊按鈕換成綠色 ✓ Credited；進度條和 ₱{已累計} / ₱{任務條件} 不顯示，任務那一行照樣顯示。"], scene: "passTaskDone" },
              { cells: ["任務進度的單位", "任務條件是充值 → 今天累計充值金額；是投注 → 今天累計有效投注。算法照既有。"] },
              { cells: ["進度超過任務條件", "進度條滿格，數字最多顯示到任務條件。"] },
              { cells: ["點過去的天數", "那一格變成「正在看」的樣式[[4.4.1#天數列]]，簽到卡、任務卡換成那一天的獎勵，**只能看、沒有按鈕**：\n· 那天有拿到：右邊綠色 ✓ Credited。\n· 任務卡不顯示進度條。"], scene: "passViewPast" },
              { cells: ["點錯過的那天", "那天沒拿到（沒登錄、任務沒完成）：右邊灰色 Missed（PM 草擬），獎勵內容變灰。"], scene: "passViewMissed" },
              { cells: ["點還沒到的天數", "那一格變成「正在看」的樣式[[4.4.1#天數列]]，簽到卡、任務卡換成那一天的獎勵，**只能看**：右邊不顯示按鈕、結果，任務卡的進度條照樣顯示，進度是 0。"], scene: "passViewFuture" },
              { cells: ["看別天時", "標題、Day 7 大獎兩格不變（數字固定是今天的進度）。點 TODAY 那格回到今天；重新進頁面也是今天。"], scene: "passViewPast" },
              { cells: ["獎勵是免費旋轉券", "照獎勵寫法。[[4.2.2#獎勵怎麼寫]]"], scene: "passLongName" },
              { cells: ["周卡到期", "再進活動頁是購買頁。[[4.1#沒有持卡]]"], scene: "buy" },
            ],
          },
        ],
      },
    ],
  },
]
