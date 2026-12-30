import type { SpecSection } from "@/components/SpecPage/types"

/** 規格內容：語言切換 */
export const PORTAL_WORDING_LANG: SpecSection[] = [
  {
    no: "1",
    title: "語言切換",
    change: "R1、R2",
    group: "語言切換",
    summary:
      "介面語言從英文、中文兩種，改成英文、Filipino、Cebuano、Taglish 四種。切換的地方搬到 Account 選單，國旗全部拿掉。\n運營寫代理後台的電腦版與手機版、管理後台（BO）都要改。這份只對照過代理後台的程式，管理後台怎麼排還沒定[[18.2#16|第 16 題]]。",
    scene: "lang.where",
    isSceneLocal: true,
    items: [
      {
        no: "1.1",
        title: "四種語言",
        blocks: [
          {
            type: "table",
            head: ["語言", "現在", "改版後"],
            versions: { now: 1, after: 2 },
            rows: [
              { cells: ["English", "有，預設", "保留，預設"] },
              { cells: ["简体中文", "有", "移除"] },
              { cells: ["Filipino", "沒有開放", "新增"] },
              { cells: ["Cebuano", "沒有", "新增"] },
              { cells: ["Taglish", "沒有", "新增"] },
            ],
          },
          {
            type: "notes",
            items: [
              "運營寫明：要新增哪幾種，看技術上做不做得到，納入之前先由技術確認。",
              "清單照上面的順序排，每一種都用自己的英文名稱顯示。",
            ],
          },
        ],
      },
      {
        no: "1.2",
        title: "在哪裡切換",
        blocks: [
          {
            type: "text",
            tag: { label: "這次要改", tone: "bright" },
            text: "",
          },
          {
            type: "table",
            head: ["改什麼", "怎麼改"],
            isHeadHidden: true,
            // prettier-ignore
            rows: [
              { cells: ["1　搬位置","**登入後切換語言的地方，從側邊欄最後一項搬到 Account 選單，選項叫 Language Preference。側邊欄那一項拿掉。**\nAccount 選單是點頭像出來的那一個：電腦版在側邊欄上方，手機版在頂欄右上角。現在有三項：Personal Center、Change password、Log Out。新的這一項排在 Change password 下面。"] },
              { cells: ["2　換清單","**點開從 简体中文、English 兩種，換成 English、Filipino、Cebuano、Taglish 四種。**"] },
              { cells: ["3　拿掉國旗","**登入後的語言清單、登入頁右上角的下拉，都不再有國旗。**\n用到國旗的只有這兩個地方，拿掉之後整個後台就沒有國旗了。手機版登入頁那顆鈕裡只有一面國旗，拿掉後顯示什麼還沒定[[18.2#15|第 15 題]]。"] },
            ],
          },
          {
            type: "plans",
            tag: { label: "還沒定", tone: "ask" },
            lead: "登入頁右上角的語言下拉，留不留？",
            items: [
              {
                name: "做法一：留著下拉",
                text: "還沒登入也能切。",
                source: "運營的手機版參考圖，同一個位置畫了一顆地球圖示",
              },
              {
                name: "做法二：下拉整個拿掉",
                text: "登入之後才能切。",
                source: "運營寫切換的地方，只寫了 Account 選單",
              },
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
            text: "下面四件現在就是這樣，運營沒有要求改，照舊。",
          },
          {
            type: "notes",
            items: [
              "畫面上的字立刻換成選的語言，不用重新整理。",
              "選擇記在這台裝置的瀏覽器裡，不跟著帳號走：換一台電腦要重選，同一台電腦換帳號登入會沿用上一個人選的。",
              "登出再登入，還是上次選的語言。",
              "從帶 ?lang= 的網址進來的，換了語言之後，同一個分頁重新整理會回到網址指定的那一種。",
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
              { cells: ["原本選中文", "English", "**參考做法**：設定一起改成 English。現在的程式不檢查存下來的語言還在不在，不處理的話：\n· 畫面的字是英文，後端回的訊息、球種、隊名還是中文\n· 登入頁的語言下拉是空白的"] },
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
              { cells: ["日曆的月份與星期", "看瀏覽器", "由瀏覽器提供，不在語系檔裡：\n· Filipino：Chrome 有，語言代碼要用 fil，用 ph 不會生效\n· Cebuano、Taglish：Chrome 沒有，不處理的話會顯示電腦自己的語言，例如中文的月份\n**參考做法**：這兩種指定用英文。Safari 還沒有測"] },
              { cells: ["成功與失敗的訊息", "看後端", "大多是後端直接回的字。前端會告訴後端現在是哪種語言；第一次來、沒有選過語言的人不會帶，回什麼語言要看後端"] },
              { cells: ["球種、玩法、聯賽、隊名", "看後端", "後端給什麼就顯示什麼"] },
              { cells: ["角色權限裡的選單名稱", "看後端", "後端給什麼就顯示什麼"] },
              { cells: ["帳號、姓名、備註", "不會", "使用者自己填的"] },
              { cells: ["寫死在程式裡的字", "不會", "這次只處理投注記錄的這兩處：\n· Jackpot 與 Jackpot Bonus[[14.2#Jackpot]]\n· 近期注單手機版明細的 [主]、[客]，寫死的是中文，拿掉中文之後英文介面還是看得到[[17.3]]\n其他先不動：佣金報表的 GGR 欄與 Perya、費率彈窗的 NO Data、佣金配置的 None、個人中心的圖表標題與選項"] },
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
            text: "沒有譯文就顯示英文，同一個畫面上會兩種語言混在一起。下面用程式現在用到的 841 筆固定字算，含資金明細的 93 種交易類型，不含這次的新英文。",
          },
          {
            type: "table",
            head: ["語言", "已有譯文", "還沒有譯文"],
            // prettier-ignore
            rows: [
              { cells: ["Filipino", "275 筆", "566 筆，約三分之二"], scene: "lang.mixed" },
              { cells: ["Cebuano", "263 筆，都在試算表裡，還沒有同步到前端", "578 筆，約三分之二"] },
              { cells: ["Taglish", "0 筆", "841 筆"] },
            ],
          },
          {
            type: "notes",
            items: [
              "已有的 Filipino 譯文讀起來比較像 Taglish，而且有一部分跟英文一模一樣，要算哪一種還沒定。",
              "已有的 Cebuano 譯文有幾筆翻錯意思，開放之前要先改好[[16.5]]。",
              "英文改了意思的字，舊譯文也要跟著改，不能直接沿用。",
            ],
          },
        ],
      },
    ],
  },
]
