import type { WeeklyPassSceneKey } from "./types"
import type { SpecSection } from "@/components/SpecPage/types"

/** 規格內容：後台的活動配置、關聯頁面與消息推送 */
export const WEEKLY_PASS_BACK: SpecSection<WeeklyPassSceneKey>[] = [
  {
    no: "2",
    title: "後台總覽",
    change: "六步裡改三步",
    group: "後端",
    scene: "adm3",
    summary:
      "活動配置六個步驟，本期改步驟 3、4、6；另外改關聯後台頁面的備註，並在消息推送加一種消息類型。",
    items: [
      {
        no: "2",
        title: "哪幾步有改",
        blocks: [
          {
            type: "table",
            head: ["步驟", "本期"],
            // prettier-ignore
            rows: [
              { cells: ["[[=2.1]] 步驟 1 活動模板設置", "無調整"] },
              { cells: ["[[=2.2]] 步驟 2 活動圖片", "無調整"] },
              { cells: ["[[=2.3]] 步驟 3 參與對象與名單", "調整"], scene: "adm3" },
              { cells: ["[[=2.4]] 步驟 4 活動條件", "新增／調整"], scene: "adm4" },
              { cells: ["[[=2.5]] 步驟 5 風控條件", "無調整"] },
              { cells: ["[[=2.6]] 步驟 6 提交預覽", "調整"], scene: "adm6" },
              { cells: ["[[=2.7]] 關聯後台頁面", "調整"] },
              { cells: ["[[=2.8]] 消息推送（活動消息）", "新增"], scene: "admMsg" },
            ],
          },
        ],
      },
      {
        no: "2.1",
        title: "步驟 1 活動模板設置：無調整",
        isLegacy: true,
        keepNo: true,
        blocks: [
          {
            type: "table",
            head: ["欄位", "既有規則（本期會用到）"],
            // prettier-ignore
            rows: [
              { cells: ["進行時間", "是**可以買卡的區間**，不是領獎截止時間。\n期間內買的卡，都能走完自己的 7 天。"] },
              { cells: ["活動狀態", "手動關閉＝強制終止整個活動，已買卡的會員也不再發剩餘天數的獎勵。"] },
            ],
          },
          { type: "text", text: "其餘見 v1 後台規格書 步驟 1。" },
        ],
      },
      {
        no: "2.2",
        title: "步驟 2 活動圖片：無調整",
        isLegacy: true,
        keepNo: true,
        blocks: [{ type: "text", text: "規則見 v1 後台規格書 步驟 2。" }],
      },
      {
        no: "2.5",
        title: "步驟 5 風控條件：無調整",
        isLegacy: true,
        keepNo: true,
        blocks: [{ type: "text", text: "規則見 v1 後台規格書 步驟 5。" }],
      },
    ],
  },
  {
    no: "2.3",
    title: "參與對象與名單（步驟 3）",
    change: "調整",
    group: "後端",
    scene: "adm3",
    summary:
      "哪些 VIP 等級可以參加周卡，在這裡的「會員等級」選。步驟 4 的 VIP 等級配置不受這裡影響，每個等級都可以配。",
    items: [
      {
        no: "2.3",
        title: "會員等級",
        blocks: [
          {
            type: "text",
            tag: { label: "原本", tone: "soft" },
            text: "周卡活動固定「全選」、反灰不能改。",
          },
          {
            type: "text",
            tag: { label: "v3", tone: "bright" },
            text: "**改成預設「全選」，操作員可以點開勾選要哪些等級**。",
          },
          {
            type: "notes",
            items: [
              "至少要選一個等級：不是全選，就是個別勾選，不能一個都不選。",
              "**選單列出 VIP0～VIP10 全部等級；VIP 特權開關沒開的等級反灰、不能選**（不是不顯示）。例：站上只開到 VIP4，VIP0～VIP4 可以選，VIP5～VIP10 反灰。",
              "操作方式跟其他活動的「會員等級」一樣（既有）。",
              "選到的等級＝可以參加；沒選到的等級＝不能參加。",
              "活動進行中改了這裡：只影響之後的新購買；已經持卡的會員照樣走完這張卡（同步驟 4 既有的「頁面上方紅字」[[2.4.4#頁面上方紅字]]）。",
            ],
          },
          {
            type: "table",
            head: ["畫面", "說明"],
            // prettier-ignore
            rows: [
              { cells: ["會員等級選單", "其餘欄位無調整，規則見 v1 後台規格書 步驟 3。"], scene: "adm3" },
            ],
          },
        ],
      },
    ],
  },
  {
    no: "2.4",
    title: "活動條件（步驟 4）",
    change: "新增／調整",
    group: "後端",
    scene: "adm4",
    summary:
      "Elite Pass、Prime Pass 兩張卡改成一張卡，用 VIP 等級頁籤配，一個等級一份配置。通用設置仍是整個活動共用一份。",
    items: [
      {
        no: "2.4",
        title: "這一步的三塊",
        blocks: [
          {
            type: "table",
            head: ["區塊", "本期"],
            // prettier-ignore
            rows: [
              { cells: ["[[=2.4.1]] VIP 等級配置", "新增"], scene: "adm4Level" },
              { cells: ["[[=2.4.2]] 七日大獎", "新增"], scene: "adm4Grand" },
              { cells: ["[[=2.4.3]] 通用設置", "調整"], scene: "adm4Common" },
            ],
          },
        ],
      },
      {
        no: "2.4.1",
        title: "VIP 等級配置",
        blocks: [
          {
            type: "table",
            head: ["欄位", "填什麼"],
            // prettier-ignore
            rows: [
              { cells: ["VIP 等級頁籤", "VIP0～VIP10，一個等級存一份配置，互不影響。\n每個等級都可以配；誰能參加看步驟 3「會員等級」。[[2.3]]"], scene: "adm4Tabs" },
              { cells: ["套用至其他等級", "勾選框，預設不勾。文案：「套用至其他等級（勾選後其餘 VIP 等級套用 VIP0 配置、不可再編輯）」。\n· 勾 → VIP1～VIP10 **整套照 VIP0**（充值要求、成功後扣除金額、7 天獎勵、七日大獎），灰掉不能改。\n· 取消 → VIP1～VIP10 可以改，內容留著剛才的 VIP0 配置。"], scene: "adm4Apply" },
              { cells: ["充值要求（PHP）", "會員要充多少錢才拿到周卡。必填、正整數。"], scene: "adm4Deposit" },
              { cells: ["成功後扣除金額（PHP）", "這筆錢裡多少是卡費（會被扣掉），其餘進會員錢包。\n**必填、整數，0 ≤ 扣除金額 ≤ 充值要求**。三種配法的例子在「拿到周卡」。[[3.1#0#500#400|三種配法]]"], scene: "adm4Deduct" },
              { cells: ["獎勵配置（第 1～7 天）", "既有表格，改兩點：\n· **額外獎勵、額外獎勵條件 7 天都必填**（既有可以留空）。\n· **獎勵類型拿掉「道具卡」**，剩 5 種：彩金、積分、免費旋轉、優惠券、免費投注。\n「額外獎勵」＝前台的 Daily Task Rewards。"], scene: "adm4Rewards" },
              { cells: ["卡型名稱", "拿掉。前台卡名固定顯示 VIP {等級} Pass。\n「充值要求」「成功後扣除金額」放在原本「卡型名稱」「周卡費用」那一排。"], scene: "adm4Pair" },
            ],
          },
          {
            type: "text",
            tag: { label: "點「下一步」時怎麼檢查", tone: "bright" },
            text: "照頁籤的等級有沒有在步驟 3 被選到，分開檢查。",
          },
          {
            type: "table",
            head: ["情況", "怎麼檢查"],
            // prettier-ignore
            rows: [
              { cells: ["步驟 3 有選到的等級", "VIP 等級配置的欄位、兩個七日大獎[[2.4.2]]都必填。這個頁籤裡的欄位顯示紅色星號。"], scene: "adm4Level" },
              { cells: ["步驟 3 沒選到的等級", "不檢查，可以留空。這個頁籤裡的欄位**不顯示紅色星號**（照樣可以配）。"] },
              { cells: ["勾了「套用至其他等級」", "只檢查 VIP0 那一份。"], scene: "adm4Apply" },
              { cells: ["扣除金額大於充值要求", "擋下，提示：『成功後扣除金額』不可大於『充值要求』"], scene: "adm4Error" },
            ],
          },
        ],
      },
      {
        no: "2.4.2",
        title: "七日大獎",
        blocks: [
          {
            type: "text",
            text: "位置：每個 VIP 頁籤裡，7 天獎勵表的下方。什麼時候發，照四種獎勵的規則。[[3.6]]",
          },
          {
            type: "table",
            head: ["欄位", "填什麼"],
            // prettier-ignore
            rows: [
              { cells: ["簽到大獎", "必填。獎勵類型（跟獎勵配置同樣 5 種[[2.4.1#獎勵配置（第 1～7 天）|獎勵配置]]）＋數量；數量規則同既有「簽到獎勵」。"], scene: "adm4GrandCheckin" },
              { cells: ["任務大獎", "必填。獎勵類型（跟獎勵配置同樣 5 種[[2.4.1#獎勵配置（第 1～7 天）|獎勵配置]]）＋數量；數量規則同既有「額外獎勵」。"], scene: "adm4GrandTask" },
            ],
          },
        ],
      },
      {
        no: "2.4.3",
        title: "通用設置",
        blocks: [
          {
            type: "table",
            head: ["欄位", "v3 調整"],
            // prettier-ignore
            rows: [
              { cells: ["領取方式", "一個改成兩個：簽到獎勵領取方式、額外獎勵領取方式。\n**兩個都固定選「自動領取」，「手動領取」反灰**。\n既有小字拿掉。"], scene: "adm4Claim" },
              { cells: ["存款強制彈窗", "這個開關拿掉（步驟 4、步驟 6 提交預覽都不再顯示）。\nv3 的離開提醒彈窗[[4.5.4]]固定會彈，不需要開關。"], scene: "payLeave" },
              { cells: ["未購買用戶購買提醒\n已購買用戶獎勵領取提醒", "兩個開關都反灰、固定關閉；名稱、說明文字照既有。\nv3 沒有紅點[[4.1.1]]；沒購買的提醒改發站內信[[2.8]]。"], scene: "adm4Remind" },
            ],
          },
        ],
      },
      {
        no: "2.4.4",
        title: "步驟 4 沒改的設置",
        isLegacy: true,
        keepNo: true,
        blocks: [
          {
            type: "table",
            head: ["設置", "既有規則（本期會用到）"],
            // prettier-ignore
            rows: [
              { cells: ["頁面上方紅字", "修改後立即生效，僅影響後續新購買，已購買的獎勵不受影響。"] },
              { cells: ["額外獎勵條件", "充值 ≥ N 或 投注 ≥ N，N 為正整數。"] },
              { cells: ["彩金所需流水倍數", "預設 3，可以改。只對彩金獎勵生效；前台 General Mechanics 的流水那一條讀這個值。"] },
              { cells: ["適用遊戲範圍", "任務條件是「投注」時，只算勾選遊戲的有效投注。"] },
            ],
          },
          {
            type: "text",
            text: "其餘見 v1 後台規格書 步驟 4、v2 規格書 後台規格。",
          },
        ],
      },
    ],
  },
  {
    no: "2.6",
    title: "提交預覽（步驟 6）",
    change: "調整",
    group: "後端",
    scene: "adm6",
    summary: "其餘欄位無調整，規則見 v1 後台規格書 步驟 6。",
    items: [
      {
        no: "2.6",
        title: "預覽顯示",
        blocks: [
          {
            type: "table",
            head: ["欄位", "預覽顯示"],
            // prettier-ignore
            rows: [
              { cells: ["卡型獎勵摘要", "位置、寫法沿用既有（既有：步驟 4 區塊最後，每張卡一行 卡名 · 周卡費用 · 有額外獎勵的天數）。v3 只改內容：\n· 現在只有一種卡，「卡型獎勵摘要」標題只出現一次，後面列出步驟 3 有選到的每個 VIP 等級，等級之間用逗號隔開。\n· 卡名 → VIP{等級} Pass；周卡費用 → 充值要求；多一項扣除金額。\n· 最後多兩項七日大獎：簽到大獎 {獎勵類型} {數量}、任務大獎 {獎勵類型} {數量}；獎勵的寫法同後台配置（券類寫券名稱）。\n勾了「套用至其他等級」也一樣，每個等級都列出來（內容都跟 VIP0 相同）。"], scene: "adm6" },
              { cells: ["領取方式", "位置沿用既有（步驟 4 區塊）。既有一項，改成兩項：簽到獎勵領取方式、額外獎勵領取方式，都顯示自動領取。[[2.4.3#領取方式]]"], scene: "adm6" },
              { cells: ["會員等級", "位置沿用既有（步驟 3 區塊），顯示步驟 3 選到的等級。"], scene: "adm6" },
            ],
          },
          {
            type: "template",
            lead: "卡型獎勵摘要的寫法",
            lines: [
              "卡型獎勵摘要： VIP{等級} Pass · 充值 {充值要求} PHP · 扣除 {扣除金額} PHP · {N} 天有額外獎勵 · 簽到大獎 {獎勵類型} {數量} · 任務大獎 {獎勵類型} {數量}，VIP{等級} Pass · …",
            ],
            // prettier-ignore
            vars: [
              { names: ["等級"], text: "步驟 3 有選到的每個 VIP 等級，一級一段，用逗號隔開。" },
              { names: ["獎勵類型", "數量"], text: "寫法同後台配置，券類寫券名稱。" },
            ],
            example:
              "卡型獎勵摘要： VIP1 Pass · 充值 300 PHP · 扣除 300 PHP · 7 天有額外獎勵 · 簽到大獎 彩金 300 · 任務大獎 積分 3000，VIP2 Pass · 充值 500 PHP · 扣除 500 PHP · 7 天有額外獎勵 · 簽到大獎 彩金 500 · 任務大獎 積分 5000",
          },
        ],
      },
    ],
  },
  {
    no: "2.7",
    title: "關聯後台頁面",
    change: "調整",
    group: "後端",
    summary:
      "資金明細、用戶積分記錄、免費旋轉發送記錄、優惠券記錄（優惠券管理）的「備註」：格式沿用既有 [卡名][內容]，調整三處：卡名從 Elite Pass／Prime Pass 改成 VIP 等級；購卡扣款後半段不再重複卡名；多兩種大獎記錄。\n後台查詢用既有頁面，不另外做查詢頁。其餘關聯頁面無調整，規則見 v1 後台規格書「關聯後台頁面影響」。",
    items: [
      {
        no: "2.7",
        title: "備註格式",
        blocks: [
          {
            type: "table",
            head: ["記錄", "備註格式"],
            // prettier-ignore
            rows: [
              { cells: ["購卡扣款", "[VIP{等級} Pass][Purchase]\n扣除金額是 0 時沒有這一筆。"] },
              { cells: ["每日簽到獎勵", "[VIP{等級} Pass][D{N} Signin {Bonus}]"] },
              { cells: ["每日任務獎勵", "[VIP{等級} Pass][D{N} Task {Bonus}]"] },
              { cells: ["簽到大獎（新增）", "[VIP{等級} Pass][Signin Grand Prize {Bonus}]"] },
              { cells: ["任務大獎（新增）", "[VIP{等級} Pass][Task Grand Prize {Bonus}]"] },
            ],
          },
          {
            type: "text",
            text: "{等級}＝買卡時的 VIP 等級，例 2；{N}＝第幾天；{Bonus} 的寫法照既有，依獎勵類型：",
          },
          {
            type: "table",
            head: ["獎勵類型", "{Bonus} 寫法", "備註示範"],
            // prettier-ignore
            rows: [
              { cells: ["彩金", "Cash {金額}", "[VIP2 Pass][D1 Signin Cash 100]"] },
              { cells: ["積分", "Points {數值}", "[VIP2 Pass][D2 Signin Points 100]"] },
              { cells: ["免費旋轉", "Free Spin {券名稱} x1", "[VIP2 Pass][D1 Task Free Spin Lucky Spin Bonus x1]"] },
              { cells: ["優惠券、免費投注", "照既有寫法，同樣是「類型 {券名稱} x1」。一份獎勵只配一張券，所以固定是 x1。", ""] },
              { cells: ["大獎", "{Bonus} 寫法照這張表的彩金、積分、券類。", "[VIP2 Pass][Signin Grand Prize Cash 500]\n[VIP2 Pass][Task Grand Prize Points 5000]"] },
            ],
          },
        ],
      },
      {
        no: "2.7.1",
        title: "兩個大獎的記錄在各頁面怎麼歸類",
        blocks: [
          {
            type: "text",
            text: "都照既有的每日獎勵，只有「備註」照備註格式的兩種大獎記錄。[[2.7#簽到大獎（新增）#任務大獎（新增）|兩種大獎記錄]]",
          },
          {
            type: "table",
            head: ["頁面", "簽到大獎、任務大獎的記錄"],
            // prettier-ignore
            rows: [
              { cells: ["資金明細", "交易類型／子類型同既有的每日獎勵。"] },
              { cells: ["用戶積分記錄", "歸屬／原因同既有的每日獎勵。"] },
              { cells: ["免費旋轉發送記錄", "同既有的每日獎勵。"] },
              { cells: ["優惠券管理 › 優惠券記錄", "來源同既有的每日獎勵：「周卡活動」。"] },
              { cells: ["即時流水稽核查詢", "類別名稱同既有的每日獎勵。"] },
              { cells: ["活動報表（數據統計）", "「天數」欄：兩個大獎的記錄顯示 Day 7。\n會員第 7 天最多 4 筆：簽到、任務、簽到大獎、任務大獎。"] },
              { cells: ["派獎審核", "審核方式選「人工審核」時，兩個大獎也進派獎審核，做法同既有。"] },
            ],
          },
        ],
      },
    ],
  },
  {
    no: "2.8",
    title: "消息推送（活動消息）",
    change: "新增",
    group: "後端",
    scene: "admMsg",
    summary:
      "在既有的「活動消息」裡加，不另開新頁。位置：公告管理 › 消息推送 › 活動消息頁籤 › 新增設定。\n沒購買周卡的會員，系統自動發一封站內信，提醒有周卡活動可以參加。運營在這裡配標題、內容、跳轉鏈接。",
    items: [
      {
        no: "2.8",
        title: "自動觸達的範圍",
        blocks: [
          {
            type: "text",
            text: "自動觸達＝未購買會員的站內信提醒；發卡成功、獎勵入賬由彈窗告知[[4.5]]，不另外發通知。",
          },
        ],
      },
      {
        no: "2.8.1",
        title: "新增設定彈窗",
        blocks: [
          {
            type: "table",
            head: ["欄位", "v3", "說明"],
            // prettier-ignore
            rows: [
              { cells: ["消息類型", "新增選項", "下拉既有只有 Reward Ready。多一個選項 Join Reminder（PM 草擬）。\n選了之後下方的觸發條件說明顯示：「符合參與對象 + 尚未購買周卡」。"], scene: "admMsg" },
              { cells: ["選擇活動", "新增選項", "消息類型選 Join Reminder 時，下拉列出周卡活動（活動配置(新) 裡的周卡活動，一個活動一項）。\n單選、必填；已經配過的活動不再列出（照既有）。"], scene: "admMsg" },
              { cells: ["消息標題", "照既有", "必填，最多 50 字；可用 {ActivityName}；可還原模板默認值。\n模板默認值：{ActivityName}。"], scene: "admMsg" },
              { cells: ["消息內容", "照既有", "必填，最多 1000 字；可還原模板默認值。\n內容由運營填，示意畫面上的是範例。"], scene: "admMsg" },
              { cells: ["按鈕跳轉鏈接", "照既有", "填相對路徑；留空就不顯示按鈕。\n模板默認值：周卡活動頁的路徑。"], scene: "admMsg" },
            ],
          },
          {
            type: "text",
            text: "列表欄位（消息類型、活動、消息標題、消息內容、按鈕跳轉鏈接、審核狀態、已發送、新增時間、操作人、操作）、審核、刪除都照既有。",
          },
        ],
      },
      {
        no: "2.8.2",
        title: "什麼時候發、發給誰",
        blocks: [
          {
            type: "table",
            head: ["項目", "規則"],
            // prettier-ignore
            rows: [
              { cells: ["發給誰", "符合這個周卡活動的參與對象[[2.3]]、沒有持卡的會員。"] },
              { cells: ["什麼時候發", "活動進行期間，會員登錄時發。"] },
              { cells: ["發幾封", "**同一個活動，每位會員只發一封**。"] },
              { cells: ["發到哪", "站內信（用戶消息中心），照「活動消息」既有。"], scene: "msg" },
              { cells: ["不發的情況", "這個活動沒有配 Join Reminder、設定還沒審核通過、活動沒開啟或不在進行時間、會員已經持卡。"] },
              { cells: ["發送記錄", "照既有：公告管理 › 消息列表。"] },
            ],
          },
        ],
      },
    ],
  },
]
