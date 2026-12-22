import type { WeeklyCardDepositSceneKey } from "./types"
import type { SpecSection } from "@/components/SpecPage/types"

/** 周卡改版會碰到的情境：每個情境講現在怎樣、周卡模式會怎樣，再給幾版畫面 */
export const WEEKLY_CARD_DEPOSIT_SECTIONS: SpecSection<WeeklyCardDepositSceneKey>[] =
  [
    {
      no: "A",
      title: "存款頁上的情境",
      change: "情境 1 到 7",
      summary: "盤點現有存款頁後發現的 7 個情境。",
      items: [
        {
          no: "1",
          title: "有三種充值方式鎖不住金額",
          blocks: [
            {
              type: "text",
              tag: { label: "現在", tone: "soft" },
              text: "· 兌換碼：點了之後下面變成輸入兌換碼，根本不是存款。\n· 銀行轉帳：點了之後是銀行清單與收款帳號，會員自己去銀行轉，轉多少自己決定。\n· 金額由第三方回傳的渠道：存款頁沒有金額欄，會員到第三方那邊才決定付多少。",
            },
            {
              type: "text",
              tag: { label: "周卡模式會怎樣", tone: "bright" },
              text: "· 這三種會員照樣點得到，付的不一定是卡價。",
            },
            {
              type: "text",
              tag: { label: "待產品決定", tone: "ask" },
              text: "· 這三種充值方式要不要隱藏。",
            },
            {
              type: "compare",
              head: ["充值方式", "照現況", "隱藏"],
              suggest: 2,
              // prettier-ignore
              rows: [
                { label: "三種一起", cells: [
                  { text: "三種都點得到", scene: "q1AllKeep" },
                  { text: "只剩鎖得住金額的渠道", scene: "q1AllHide" },
                ] },
                { label: "兌換碼", cells: [
                  { text: "點得到，下面變成輸入兌換碼", scene: "q1RedeemKeep" },
                  { text: "列表上沒有兌換碼", scene: "q1RedeemHide" },
                ] },
                { label: "銀行轉帳", cells: [
                  { text: "點得到，轉多少自己決定", scene: "q1BankKeep" },
                  { text: "列表上沒有銀行轉帳", scene: "q1BankHide" },
                ] },
                { label: "第三方回傳金額", cells: [
                  { text: "點得到，沒有金額欄可以鎖", scene: "q1ThirdKeep" },
                  { text: "列表上沒有這類渠道", scene: "q1ThirdHide" },
                ] },
              ],
            },
          ],
        },
        {
          no: "2",
          title: "有的渠道收不了卡價",
          blocks: [
            {
              type: "text",
              tag: { label: "現在", tone: "soft" },
              text: "· 每個渠道有自己的最低與最高存款金額，但充值方式不會因為金額不合就變灰或消失，一律點得到。\n· 金額不合時，金額欄下面出現紅字，送出按鈕不能按。\n· 填了金額再換渠道，金額不合新渠道的限額就會被清空。",
            },
            {
              type: "text",
              tag: { label: "周卡模式會怎樣", tone: "bright" },
              text: "· 例如卡價 500，某渠道最低要存 1,000。會員一點這個渠道，卡價就被清空；金額又是鎖住的，填不回去，卡在這裡送不出去。",
            },
            {
              type: "text",
              tag: { label: "待產品決定", tone: "ask" },
              text: "· 選一種做法：置灰不能點，或直接不顯示。",
            },
            {
              type: "table",
              head: ["做法", "會員看到什麼"],
              // prettier-ignore
              rows: [
                { cells: ["置灰不能點", "看得到這個渠道，但點不了（置灰的樣子要請設計補）"], scene: "q2Disabled" },
                { cells: ["直接不顯示", "只看得到收得了卡價的渠道"], scene: "q2Hidden" },
              ],
            },
          ],
        },
        {
          no: "3",
          title: "沒有任何渠道收得了卡價",
          blocks: [
            {
              type: "text",
              tag: { label: "現在", tone: "soft" },
              text: "· 存款頁沒有「沒有充值方式可用」的畫面。\n· 唯一類似的是全部渠道都在維護：能提款就自動切到提款，都不能就離開存款頁並跳一句「暫時無法存款」。",
            },
            {
              type: "text",
              tag: { label: "周卡模式會怎樣", tone: "bright" },
              text: "· 照情境 1、2 把不適用的拿掉之後，可能一個都不剩。會員看到空的列表，不知道發生什麼事。",
            },
            {
              type: "text",
              tag: { label: "待產品決定", tone: "ask" },
              text: "· 給一段提示文案。\n· 決定按鈕帶會員去哪。",
            },
            {
              type: "table",
              head: ["做法", "會員看到什麼"],
              // prettier-ignore
              rows: [
                { cells: ["照現況", "空的列表，沒有說明，也沒有按鈕"], scene: "q3Bare" },
                { cells: ["加提示與按鈕", "一段說明，加一顆按鈕（畫面上先放回周卡頁）"], scene: "q3Tip" },
              ],
            },
          ],
        },
        {
          no: "4",
          title: "存款頁上還有三樣跟優惠有關的東西",
          blocks: [
            {
              type: "text",
              tag: { label: "現在", tone: "soft" },
              text: "· 返利角標：渠道有返利，充值方式右上角就會標「幾% Bonus」。\n· 額外獎勵：渠道有返利，送出按鈕上面就多一條「You Will Receive An Extra」，金額是存款金額 × 返利比例。\n· 廣告輪播：後台有配圖就顯示在最下面，點了會跳去那張圖的連結。",
            },
            {
              type: "text",
              tag: { label: "周卡模式會怎樣", tone: "bright" },
              text: "· 優惠券隱藏之後，這三樣還在。前兩樣在告訴會員有返利可拿，廣告可能把會員帶去別的活動。",
            },
            {
              type: "text",
              tag: { label: "待產品決定", tone: "ask" },
              text: "· 這三樣要不要一起隱藏。\n· 周卡這筆存款，渠道返利還給不給。",
            },
            {
              type: "table",
              head: ["做法", "會員看到什麼"],
              // prettier-ignore
              rows: [
                { cells: ["照現況", "返利角標、額外獎勵、廣告輪播都在"], scene: "q4Keep" },
                { cells: ["三樣都隱藏", "只剩選渠道與送出"], scene: "q4Hide" },
              ],
            },
          ],
        },
        {
          no: "5",
          title: "送出之後，會員被帶回首頁",
          blocks: [
            {
              type: "text",
              tag: { label: "現在", tone: "soft" },
              text: "· 送出成功後另開付款頁，主站跳出「Payment Information」提示。\n· 提示上只有一顆按鈕 Play Now，按了回首頁。",
            },
            {
              type: "text",
              tag: { label: "周卡模式會怎樣", tone: "bright" },
              text: "· 會員付完款回來，人在首頁，找不到剛買的卡。",
            },
            {
              type: "text",
              tag: { label: "待產品決定", tone: "ask" },
              text: "· 按鈕要不要改成回周卡頁。\n· 要改的話，按鈕上的文案。",
            },
            {
              type: "table",
              head: ["做法", "會員看到什麼"],
              // prettier-ignore
              rows: [
                { cells: ["照現況", "按鈕是 Play Now，按了回首頁"], scene: "q5Home" },
                { cells: ["回周卡頁", "按鈕帶會員回周卡頁"], scene: "q5Weekly", isSuggested: true },
              ],
            },
          ],
        },
        {
          no: "6",
          title: "離開存款頁時會跳兩個挽留彈窗",
          blocks: [
            {
              type: "text",
              tag: { label: "現在", tone: "soft" },
              text: "· 周卡推廣彈窗：會員沒有生效中的周卡、後台有開推廣、今天沒勾「不再提示」，離開存款頁就會跳。手機與電腦都會。\n· 首存挽留彈窗：會員有首存活動可參加、沒有還沒付款的單，離開存款頁就會跳。只有手機會。\n· 兩個條件都成立時會不會接連跳：工程還在查。",
            },
            {
              type: "text",
              tag: { label: "周卡模式會怎樣", tone: "bright" },
              text: "· 會員正是來買周卡的，卻被問要不要買周卡；首存優惠在周卡模式下也用不了。",
            },
            {
              type: "text",
              tag: { label: "待產品決定", tone: "ask" },
              text: "· 周卡模式下，這兩個彈窗要不要跳過。",
            },
            {
              type: "table",
              head: ["做法", "會員看到什麼"],
              // prettier-ignore
              rows: [
                { cells: ["照現況 · 周卡推廣", "離開時跳出周卡推廣彈窗"], scene: "q6Promo" },
                { cells: ["照現況 · 首存挽留", "離開時跳出首存挽留彈窗"], scene: "q6First" },
                { cells: ["兩個都跳過", "直接離開，不跳彈窗"], scene: "q6Skip", isSuggested: true },
              ],
            },
          ],
        },
        {
          no: "7",
          title: "Maya 與 GLife 用戶進不了存款頁",
          blocks: [
            {
              type: "text",
              tag: { label: "現在", tone: "soft" },
              text: "手機版在周卡頁點 Deposit 時：\n· 在 Maya 裡面開啟的會員：開 Maya 專用的存款彈窗，不進存款頁，金額自己填。\n· GLife 註冊的會員，而且後台沒開放 GLife 存提：點了沒有任何反應。",
            },
            {
              type: "text",
              tag: { label: "周卡模式會怎樣", tone: "bright" },
              text: "· 這兩種會員都到不了金額鎖定的存款頁，等於買不了周卡。\n· Maya 環境能不能用一般的充值方式：工程還在查。",
            },
            {
              type: "text",
              tag: { label: "待產品決定", tone: "ask" },
              text: "· 這兩種會員要怎麼買周卡。",
            },
            {
              type: "compare",
              head: ["會員", "照現況", "調整後"],
              // prettier-ignore
              rows: [
                { label: "Maya", cells: [
                  { text: "開 Maya 專用彈窗，沒有帶卡價", scene: "q7MayaPopup" },
                  { text: "也進周卡存款頁，金額鎖定", scene: "q7MayaPage" },
                ] },
                { label: "GLife", cells: [
                  { text: "點了沒反應", scene: "q7GlifeSilent" },
                  { text: "跳一句提示，說明目前不能存款", scene: "q7GlifeTip" },
                ] },
              ],
            },
          ],
        },
      ],
    },
    {
      no: "B",
      title: "流程上的情境",
      change: "情境 8、9",
      summary: "這兩個不影響存款頁長什麼樣，所以沒有畫面。",
      items: [
        {
          no: "8",
          title: "還沒實名的會員",
          blocks: [
            {
              type: "text",
              tag: { label: "現在", tone: "soft" },
              text: "· 手機版：後台有開「充值需要實名」而會員還沒認證，點 Deposit 會直接被帶去實名認證頁。\n· 電腦版：存提彈窗照開，存款那一塊變成「請先完成認證」的引導。\n· 認證完成後會把會員帶到哪一頁：工程還在查。",
            },
            {
              type: "text",
              tag: { label: "周卡模式會怎樣", tone: "bright" },
              text: "· 會員被帶去認證時沒有帶著卡價，認證完不會自己回到周卡的存款頁。",
            },
            {
              type: "text",
              tag: { label: "待產品決定", tone: "ask" },
              text: "· 認證完要自動回到周卡的存款頁，還是讓會員自己回周卡頁再點一次。",
            },
          ],
        },
        {
          no: "9",
          title: "送出後沒付款，又回來再送一次",
          blocks: [
            {
              type: "text",
              tag: { label: "現在", tone: "soft" },
              text: "· 存款頁不擋重複送出，每按一次就多一張存款單、多開一次付款頁。\n· 只有一種情況會先問一句：勾了每日存款活動的優惠，而且有一張舊單還沒付款。",
            },
            {
              type: "text",
              tag: { label: "周卡模式會怎樣", tone: "bright" },
              text: "· 優惠是隱藏的，所以那一句也不會問，會員可以連續送出好幾張卡價的存款單。",
            },
            {
              type: "text",
              tag: { label: "待產品決定", tone: "ask" },
              text: "· 要不要擋。\n· 要擋的話，擋下來時顯示什麼。",
            },
          ],
        },
      ],
    },
  ]
