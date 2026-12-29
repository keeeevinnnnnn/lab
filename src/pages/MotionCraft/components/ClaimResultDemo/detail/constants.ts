import type { CompareCondition, CompareWay } from "../../ComparePage/types"
import { RESULT_AUTO_CLOSE_MS, RESULT_BTN_SPOT } from "../constants"
import type { ResultWay } from "../plans"

/** 四種做法，順序即編號 */
export const RESULT_WAY_OPTIONS: (CompareWay & { value: ResultWay })[] = [
  {
    value: "bomb",
    label: "點燃炸彈",
    desc: "按鈕變成點燃的炸彈，引信燒著等結果。領到就炸開，把整個窗炸出來。",
    points: [
      { label: "等的時候", text: "炸彈一下一下鼓起來，火花一直燒。" },
      {
        label: "領到",
        text: "炸彈跳起來落下炸開，底框、金額、人、金幣同一下出來。",
      },
      { label: "沒領到", text: "火花熄掉，炸彈塌下去，縮回按鈕。" },
    ],
  },
  {
    value: "coin",
    label: "收成金幣",
    desc: "按鈕變成金幣，在原位小跳著等結果。領到就跳起來砸開窗。",
    points: [
      { label: "等的時候", text: "坐在按鈕的位置一下一下小跳，第三下高一點。" },
      {
        label: "領到",
        text: "金幣砸開底框再彈起來，最後落在底框上的就是同一枚。",
      },
      { label: "沒領到", text: "側過來變回圓，打開成按鈕，左右搖兩下。" },
    ],
    isSuggested: true,
  },
  {
    value: "mini",
    label: "縮成小鈕",
    desc: "按鈕縮小，三個點輪流跳著等結果。領到就翻面打開成底框。",
    points: [
      { label: "等的時候", text: "小鈕裡三個點輪流跳，跟一般按鈕讀取一樣。" },
      { label: "領到", text: "小鈕翻面打開成底框，金額蓋下去把人頂出來。" },
      { label: "沒領到", text: "三個點不見，小鈕打開，字回來。" },
    ],
  },
  {
    value: "now",
    label: "現在這版",
    desc: "上一輪的「一下頂出」，留著對照。按鈕不變形，領到才長成底框。",
    points: [
      { label: "等的時候", text: "按鈕只有變淡，等久了卡片上的金幣堆跳一下。" },
      { label: "領到", text: "按鈕長成底框，金額蓋下去把人頂出來。" },
      { label: "沒領到", text: "按鈕變回原本的顏色。" },
    ],
  },
]

/** 可以換的條件：後端多久回（ms）、有沒有領到、領多少 */
export const RESULT_CONDITIONS: CompareCondition[] = [
  {
    key: "reply",
    label: "後端多久回",
    options: [
      { value: "1000", label: "1 秒" },
      { value: "200", label: "秒回" },
      { value: "3000", label: "3 秒" },
    ],
  },
  {
    key: "result",
    label: "結果",
    options: [
      { value: "claimed", label: "領到" },
      { value: "failed", label: "沒領到" },
    ],
  },
  {
    key: "amount",
    label: "領多少",
    options: [
      { value: "small", label: "₱20" },
      { value: "large", label: "₱50,020" },
    ],
  },
]

/** 每一種都一樣的規則，給開發看 */
export const RESULT_SHARED_RULE = `- 按下去就開一層透明的全螢幕彈窗蓋在上面，變形中的按鈕畫在這一層，原本的按鈕先藏起來；接口在這一層裡打，跟現在的禮盒彈窗一樣
- 等的時候不壓暗，也不能點背景；領到那一刻才開始壓暗
- 沒領到包含逾時、活動結束。提示用現有的 react-hot-toast，文字是接口回的錯誤；按鈕變回來之後關掉這一層
- 領到、沒領到，關掉這一層之後都要刷新任務列表與餘額，跟現在一樣
- 點任一處就收。金額出現後、站穩前點的那一下先記著，一站穩馬上收：連點的人也看得到領了多少，金幣不會停在半空淡掉
- 金額出現前點的都不算
- 沒有點的話，站穩後 ${RESULT_AUTO_CLOSE_MS / 1000} 秒自己收
- 有加碼挑戰的任務走翻牌，不會出現這個窗
- 收窗之後，領完的卡沉下去、後面的卡補上來，用專案原本的動畫；這裡只是示意
- 窗與炸彈的圖在進頁面時就先載好並解碼，不要等按下去才抓
- 系統設定減少動態時，不播變形，按鈕變淡等結果，結果窗直接淡入淡出`

/** 畫面怎麼擺，給開發看 */
export const RESULT_LAYOUT_RULE = `- 別的寬度：位置、大小與位移一起乘上「實際寬 ÷ 390」
- 結果窗 240 × 190，底框左右置中
- 由下往上疊：壓暗 → 金幣的影子 → 變形中的按鈕、圓、小金幣、炸彈 → 椰子樹與夕陽 → 放射光 → 螢幕 → 三位女生 → 還在底框後面的金幣 → 底框 → 後面那一枚 → 金幣 → 金額 → 星光
- 按鈕與底框都切成左右兩半，各自裝在自己的框裡、超出中線就裁掉；收起來是兩半往中間推，打開是往外拉，兩頭的形狀不會被壓扁
- 底框後面的五樣放在同一個框裡，框的下緣在底框上緣往下 23，超出就裁掉；從底框後面跳出來就是靠這一刀
- 金幣要單獨一張，跟後面那一枚分開；停好時兩張剛好疊合
- 領取鈕離底框停好的位置：左右 ${RESULT_BTN_SPOT.x}、上下 ${RESULT_BTN_SPOT.y}。正式上線要在按下去時當場量：卡片會左右滑、頁面會上下捲
- 金額太長時整串等比縮小，最寬 192；越長的起點越小，不撐出底框`
