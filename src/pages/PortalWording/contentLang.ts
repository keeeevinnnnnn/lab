import { PORTAL_LANG_SCENE } from "./constants"
import type { SpecSection } from "@/components/SpecPage/types"

/** 規格內容：語言切換 */
export const PORTAL_WORDING_LANG: SpecSection[] = [
  {
    no: "1",
    title: "語言切換",
    change: "R1、R2",
    group: "語言切換",
    summary:
      "這份只寫代理後台，電腦版與手機版都要改。管理後台（BO）運營也寫了要改，另外排[[18.2#7|第 7 題]]。",
    scene: PORTAL_LANG_SCENE,
    items: [
      {
        no: "1.1",
        title: "語言從兩種改成四種",
        blocks: [
          {
            type: "table",
            head: ["語言", "這次", "日曆的月份與星期"],
            // prettier-ignore
            rows: [
              { cells: ["English", "保留，預設", "英文"] },
              { cells: ["Filipino", "**新增**", "Filipino\n> 語言代碼用 fil，用 ph 不會生效"] },
              { cells: ["Cebuano", "**新增**", "英文\n> 瀏覽器沒有這種語言，要指定用英文"] },
              { cells: ["Taglish", "**新增**", "英文\n> 瀏覽器沒有這種語言，要指定用英文"] },
              { cells: ["简体中文", "**移除**", "—"] },
            ],
          },
          {
            type: "text",
            text: "清單照這個順序排，每一種都用自己的英文名稱。還沒有譯文的字顯示英文。\n日曆是用 Chrome 量的，Safari 還沒有測。",
          },
        ],
      },
      {
        no: "1.2",
        title: "要改的三件事",
        blocks: [
          {
            type: "table",
            head: ["改什麼", "怎麼改"],
            isHeadHidden: true,
            // prettier-ignore
            rows: [
              { cells: ["1　搬位置", "**切換語言從側邊欄最後一項，搬到點頭像打開的 Account 選單，叫 Language Preference。**\n排在 Change password 下面，側邊欄那一項拿掉。手機版的頭像在頂欄右上角。"] },
              { cells: ["2　換清單、拿掉國旗", "**登入後的清單與登入頁右上角的下拉，都換成上面四種，不放國旗。**"] },
              { cells: ["3　原本選中文的人", "**改成 English，瀏覽器裡存的設定也要一起改掉。**\n只改畫面的話，後端回的訊息、球種、隊名還是中文，登入頁的下拉會是空白的。網址帶 ?lang=zh 的當作沒帶。"] },
            ],
          },
          {
            type: "text",
            text: "其他照舊：選了立刻生效，記在這台裝置的瀏覽器裡，不跟著帳號走。",
          },
          {
            type: "plans",
            tag: { label: "待確認", tone: "ask" },
            lead: "登入頁右上角的下拉，留不留？",
            items: [
              {
                name: "做法一：留著",
                text: "還沒登入也能切。手機版那顆鈕現在只有國旗，參考做法是換成地球圖示。",
              },
              {
                name: "做法二：整個拿掉",
                text: "登入之後才能切。",
              },
            ],
          },
          { type: "text", text: "請產品回答[[18.2#6|第 6 題]]。" },
        ],
      },
      {
        no: "1.3",
        title: "切了語言不會跟著變的字",
        blocks: [
          {
            type: "text",
            text: "選單、欄名、按鈕、提示文字、匯出檔的欄名與檔名都會變。下面這些不從語系檔拿，沒有變不算錯。",
          },
          {
            type: "table",
            head: ["字", "會看到什麼"],
            // prettier-ignore
            rows: [
              { cells: ["成功與失敗的訊息", "後端回什麼就顯示什麼。第一次來、還沒選過語言的人，前端不會告訴後端是哪一種"] },
              { cells: ["球種、玩法、聯賽、隊名", "後端回什麼就顯示什麼"] },
              { cells: ["角色權限裡的選單名稱", "後端回什麼就顯示什麼。選單改了名，這裡要後端改[[12.2]]"] },
              { cells: ["寫死在程式裡的英文", "維持英文：佣金報表的 GGR 欄與 Perya、費率彈窗的 NO Data、佣金配置的 None、個人中心的圖表標題與遊戲統計的 Bet、Win、GGR"] },
            ],
          },
        ],
      },
    ],
  },
]
