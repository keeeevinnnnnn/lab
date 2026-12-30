import type { SpecSection } from "@/components/SpecPage/types"

/** 規格內容：語言切換 */
export const PORTAL_WORDING_LANG: SpecSection[] = [
  {
    no: "1",
    title: "語言切換",
    change: "R1、R2",
    group: "語言切換",
    summary:
      "介面語言從英文、中文兩種，改成英文、Filipino、Cebuano、Taglish 四種。切換的地方搬到 Account 選單，國旗全部拿掉。\n運營寫代理後台的電腦版與手機版、管理後台（BO）都要改。這份只對照過代理後台的程式，管理後台怎麼排還沒定[[15.1#8|第 8 題]]。",
    scene: "lang.list.after",
    items: [
      {
        no: "1.1",
        title: "四種語言",
        blocks: [
          {
            type: "table",
            head: ["語言", "現在", "改版後", "程式用的代碼"],
            // prettier-ignore
            rows: [
              { cells: ["English", "有，預設", "保留，預設", "en"] },
              { cells: ["简体中文", "有", "移除", "zh"] },
              { cells: ["Filipino", "沒有開放", "新增", "fil"] },
              { cells: ["Cebuano", "沒有", "新增", "ceb"] },
              { cells: ["Taglish", "沒有", "新增", "fil-taglish"] },
            ],
          },
          {
            type: "notes",
            items: [
              "運營寫明：要新增哪幾種，看技術上做不做得到，納入之前先由技術確認。",
              "清單照上面的順序排，每一種都用自己的英文名稱顯示。「程式用的代碼」是我們補的，運營沒寫。",
            ],
          },
        ],
      },
      {
        no: "1.2",
        title: "在哪裡切換",
        blocks: [
          {
            type: "compare",
            head: ["位置", "現在", "改版後"],
            rows: [
              {
                label: "登入後",
                cells: [
                  {
                    text: "側邊欄最後一項，點開是兩種語言，各有一面國旗",
                    scene: "lang.list.now",
                  },
                  {
                    text: "Account 選單多一項 Language Preference，點開是四種語言，沒有國旗",
                    scene: "lang.list.after",
                  },
                ],
              },
              {
                label: "登入頁",
                cells: [
                  {
                    text: "右上角有語言下拉，手機版只顯示一面國旗",
                    scene: "lang.login.now",
                  },
                  {
                    text: "還沒定，運營沒有寫到登入頁。下面兩種做法選一種",
                    scene: "lang.login.keep",
                  },
                ],
              },
            ],
          },
          {
            type: "table",
            head: ["登入頁的做法", "會怎樣", "原文怎麼寫"],
            // prettier-ignore
            rows: [
              { cells: ["留著下拉，拿掉國旗", "還沒登入也能切，清單換成四種語言", "「移除語言選擇器及其他位置的所有國旗圖示」。登入頁的參考圖右上角也畫了一顆地球圖示"], scene: "lang.login.keep", isSuggested: true },
              { cells: ["下拉整個拿掉", "登入之前不能切，顯示上次選的語言，沒選過就是英文", "「語言切換（Account 選單 > Language Preference）」，只寫了這一個地方"], scene: "lang.login.after" },
            ],
          },
          {
            type: "notes",
            items: [
              "Account 選單是點頭像出來的那一個：電腦版在側邊欄上方，手機版在頂欄右上角。現在有三項：Personal Center、Change password、Log Out。",
              "用到國旗的只有上面兩個地方，拿掉之後整個後台就沒有國旗了。",
            ],
          },
        ],
      },
      {
        no: "1.3",
        title: "選了之後",
        blocks: [
          {
            type: "text",
            text: "下面三件現在就是這樣，運營沒有要求改，照舊。",
          },
          {
            type: "notes",
            items: [
              "畫面上的字立刻換成選的語言，不用重新整理。",
              "選擇記在這台裝置的瀏覽器裡，不跟著帳號走：換一台電腦要重選，同一台電腦換帳號登入會沿用上一個人選的。",
              "登出再登入，還是上次選的語言。",
            ],
          },
        ],
      },
      {
        no: "1.4",
        title: "打開時顯示哪一種",
        blocks: [
          {
            type: "table",
            head: ["情況", "顯示", "要留意"],
            // prettier-ignore
            rows: [
              { cells: ["第一次來、沒有選過", "English", "現在就是這樣"] },
              { cells: ["原本選英文", "English", ""] },
              { cells: ["原本選中文", "English", "**參考做法**：設定一起改成 English。現在的程式不檢查存下來的語言還在不在，不處理的話這些人會卡在一個已經不存在的語言"] },
              { cells: ["網址帶 ?lang=zh", "照原本的設定", "現在的程式會略過不支援的語言，拿掉中文之後就是當作沒帶"] },
            ],
          },
        ],
      },
      {
        no: "1.5",
        title: "哪些字會跟著語言換",
        blocks: [
          {
            type: "table",
            head: ["字", "會不會換", "要留意"],
            // prettier-ignore
            rows: [
              { cells: ["選單、欄名、按鈕、頁籤、提示文字", "會", "沒有譯文的顯示英文"] },
              { cells: ["匯出檔的欄名與檔名", "會", "跟畫面用的是同一批字"] },
              { cells: ["日曆的月份與星期", "會", "由瀏覽器提供，三種新語言各家瀏覽器支不支援要實測"] },
              { cells: ["成功與失敗的訊息", "看後端", "大多是後端直接回的字。前端會告訴後端現在是哪種語言"] },
              { cells: ["球種、玩法、聯賽、隊名", "看後端", "後端給什麼就顯示什麼"] },
              { cells: ["角色權限裡的選單名稱", "看後端", "後端給什麼就顯示什麼"] },
              { cells: ["帳號、姓名、備註", "不會", "使用者自己填的"] },
              { cells: ["寫死在程式裡的英文", "不會", "投注記錄的 Jackpot 與 Jackpot Bonus、佣金報表的 GGR 欄、個人中心的圖表標題、圖片編輯器"] },
            ],
          },
        ],
      },
      {
        no: "1.6",
        title: "還沒有譯文的字",
        blocks: [
          {
            type: "text",
            text: "沒有譯文就顯示英文，同一個畫面上會兩種語言混在一起。下面用程式現在用到的 686 筆固定字算，不含這次的新英文。",
          },
          {
            type: "table",
            head: ["語言", "已有譯文", "還沒有譯文"],
            // prettier-ignore
            rows: [
              { cells: ["Filipino", "172 筆", "514 筆，約四分之三"], scene: "lang.mixed" },
              { cells: ["Cebuano", "160 筆，都在試算表裡，還沒有同步到前端", "526 筆，約四分之三"] },
              { cells: ["Taglish", "0 筆", "686 筆"] },
            ],
          },
          {
            type: "notes",
            items: [
              "已有的 Filipino 譯文讀起來比較像 Taglish，而且有一部分跟英文一模一樣，要算哪一種還沒定。",
              "已有的 Cebuano 譯文有幾筆翻錯意思，開放之前要先改好[[17.5]]。",
              "英文改了意思的字，舊譯文也要跟著改，不能直接沿用。",
            ],
          },
        ],
      },
    ],
  },
]
