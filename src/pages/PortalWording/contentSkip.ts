import type { SpecSection } from "@/components/SpecPage/types"

/** 規格內容：這次不做的，各缺什麼、誰給 */
export const PORTAL_WORDING_SKIP: SpecSection = {
  no: "18",
  title: "這次不做的 5 件",
  change: "各缺一樣東西",
  group: "另外記下來的",
  summary: "每一件都不擋英文上線。缺的東西到了就做，做法前面各章都寫好了。",
  items: [
    {
      no: "18.1",
      title: "缺什麼，誰給",
      blocks: [
        {
          type: "table",
          head: ["不做什麼", "缺什麼", "誰給", "到了改哪裡"],
          // prettier-ignore
          rows: [
            { cells: ["加三種新語言，拿掉中文", "· 譯文：Filipino 566 筆、Cebuano 578 筆、Taglish 841 筆，不含這次的新英文\n· Cebuano 與 Taglish 的語言代碼\n· 成功與失敗訊息的譯文", "譯文：運營\n代碼與訊息：後端", "語言清單與原本選中文的人[[1.2#3　換清單#4　原本選中文的人|這兩件]]\n開放 Cebuano 之前，先改好翻錯的字[[16.5|這幾筆]]"] },
            { cells: ["搜尋框的提示寫「電話也能查」", "搜尋還查不到電話號碼", "後端", "代理列表[[4.1#Account/Name/Email|這一格]]\n會員列表[[5.1#Please enter account/name|這一格]]"] },
            { cells: ["拿掉改密碼的按鈕", "「忘記密碼」還沒上線。先拿掉的話，下級代理忘了密碼沒人能改", "做忘記密碼的人", "代理列表[[4.1#Change password|這一顆]]"] },
            { cells: ["角色權限裡的選單名稱", "勾選權限時看到的選單名稱是後端給的，前端改不到", "後端", "後端改好就會跟著變，前端不用動"] },
            { cells: ["管理後台（BO）的字", "沒有列出要改哪些字", "運營", "另外開一份，不在這裡"] },
          ],
        },
      ],
    },
  ],
}
