import type { DailySpecSceneKey } from "./types"
import type { SpecSection } from "@/components/SpecPage/types"

/** 規格內容：4. 前台會看到什麼 */
export const DAILY_SPEC_SECTIONS: SpecSection<DailySpecSceneKey>[] = [
  {
    no: "4.0",
    title: "總覽",
    change: "什麼情況看得到什麼",
    summary:
      "同一種情況下，存款頁的 banner、券，以及入口卡片、詳情頁各自會怎樣。每個元素的細節在後面的小節。",
    items: [
      {
        no: "4.0",
        title: "情況 × 元素",
        blocks: [
          {
            type: "matrix",
            head: ["情況", "banner", "券", "入口卡片", "詳情頁"],
            // prettier-ignore
            rows: [
              { label: "發獎日，次數還沒用完", scene: "fresh", cells: [["on", "顯示", "動態文案"], ["on", "出現"], ["on", "顯示"], ["on", "進得了"]] },
              { label: "今天次數用完", scene: "done", cells: [["off", "隱藏", "隔天 00:00 再出現"], ["off", "收掉"], ["on", "照常顯示"], ["on", "進得了"]] },
              { label: "不發獎日", scene: "noReward", cells: [["off", "不顯示"], ["off", "不出現"], ["off", "不顯示", "隔天有配置獎勵再出現"], ["off", "進不了"]] },
              { label: "玩家不符合參與條件", scene: "ineligible", cells: [["off", "不顯示"], ["off", "不出現"], ["off", "不顯示"], ["off", "進不了"]] },
              { label: "活動沒開放", cells: [["off", "不顯示"], ["off", "不出現"], ["off", "不顯示"], ["unknown", "規格沒寫"]] },
            ],
          },
          {
            type: "text",
            text: "出處：banner[[4.2.1]]　券[[4.2.3]]　入口卡片與詳情頁[[4.3.3]]",
          },
        ],
      },
    ],
  },
  {
    no: "4.1",
    title: "首頁存款按鈕",
    change: "既有 · 無調整",
    summary: "首頁存款按鈕無調整。",
    items: [
      {
        no: "4.1",
        title: "既有規則",
        isLegacy: true,
        blocks: [
          { type: "text", text: "規則見 v1 規格書（daily_spec.html）4.1。" },
        ],
      },
    ],
  },
  {
    no: "4.2",
    title: "存款頁",
    change: "含 v2 調整",
    summary:
      "這一頁本期只改兩處：活動小 banner[[4.2.1]]、券出現的條件[[4.2.3]]。其餘都是既有、不變動（灰框）。",
    items: [
      {
        no: "4.2.1",
        title: "活動小 banner",
        blocks: [
          {
            type: "text",
            text: "P0 需求，12/14 上生產。什麼情況會顯示[[4.0]]",
          },
          {
            type: "template",
            lead: "動態文案 · 固定兩行（照設計稿）",
            lines: [
              "Today's {第幾筆} Deposit +{百分比}%",
              "(Up To ₱{上限金額})",
            ],
            vars: [
              {
                names: ["第幾筆"],
                text: "今天已用掉的次數 ＋ 1，英文序數 1st、2nd、3rd…",
              },
              {
                names: ["百分比", "上限金額"],
                text: "跟券面同一組數字；金額整數不補 .00。[[4.2.5]]",
              },
            ],
            example:
              "第 1 筆配 20%、上限 2,000 → Today's 1st Deposit +20%／(Up To ₱2,000)",
          },
          {
            type: "table",
            head: ["情況／操作", "banner 怎麼顯示"],
            rows: [
              {
                cells: ["勾券送出一筆", "跟券面一起換成下一筆，不用重新整理。"],
                scene: "submitted",
              },
              {
                cells: ["今天次數用完", "隱藏，隔天 00:00 再出現。"],
                scene: "done",
                note: "取代 v1 規格書 4.2.3 的「今天用完了：banner 照常」",
              },
              {
                cells: [
                  "不發獎日（今天沒有配置獎勵）",
                  "不顯示，跟獎勵列表卡片一起。[[4.3.3]]",
                ],
                scene: "noReward",
                note: "取代第一期的「顯示固定文案 Deposit & Claim Your Bonus Now!」",
              },
              { cells: ["點 banner", "進活動詳情頁（照第一期）。"] },
              {
                cells: ["多語系", "不做多語系：所有語系都顯示這兩行英文。"],
              },
              {
                cells: [
                  "文案太長",
                  "不能截斷：放不下就縮字；右邊 View 不能被擠掉。",
                ],
              },
              {
                cells: [
                  "其餘",
                  "樣式照設計稿；位置、讀取失敗不顯示：照第一期不變。",
                ],
              },
            ],
          },
        ],
      },
      {
        no: "4.2.3",
        title: "券 · 什麼時候出現",
        blocks: [
          {
            type: "conditions",
            lead: "出現條件多一條，全部滿足券才出現：",
            items: [
              "活動開放中[[2.2.2]]",
              "今天是發獎日",
              "今天次數還沒用完[[3.1]]",
              "玩家符合參與條件[[2.4.5]]",
            ],
          },
        ],
      },
      {
        no: "4.2",
        title: "既有規則",
        isLegacy: true,
        blocks: [
          {
            type: "table",
            head: ["小節", "既有規則"],
            rows: [
              {
                cells: [
                  "4.2.2 券面逐筆換",
                  "每用掉一筆，券面馬上換成下一筆；最後一筆用完，整張券收掉。",
                ],
              },
              {
                cells: [
                  "4.2.3 領不到獎的人",
                  "充值失敗、同 IP 超限、外部投注站來源用戶：前台跟一般人一樣，不說原因。",
                ],
              },
              {
                cells: [
                  "4.2.4 停留跨日",
                  "停在存款頁過了 00:00（GMT+8）→ 自動刷新，換成新一天的第 1 筆。",
                ],
              },
              {
                cells: [
                  "4.2.5 券面數字取哪一格",
                  "後台獎勵配置「今天星期幾 × VIP 等級 × 渠道 × 下一筆」那一格。",
                ],
              },
            ],
          },
          { type: "text", text: "其餘見 v1 規格書（daily_spec.html）4.2。" },
        ],
      },
    ],
  },
  {
    no: "4.3",
    title: "活動詳情頁",
    change: "含 v2 新增／調整",
    summary:
      "怎麼進來：Rewards ＞ Promotion 點這張卡片，或點存款頁小 banner。H5／APP 是整頁，PC 是彈窗，內容一樣。\n本期改三處：① 入口多兩個條件[[4.3.3]]　② 清單多一欄 Status、換排序[[4.3.5]]　③ 卡片最上方加重置倒計時[[4.3.6]]　其餘不變（灰框）。",
    items: [
      {
        no: "4.3.3",
        title: "入口 · 獎勵列表卡片什麼時候出現",
        blocks: [
          {
            type: "conditions",
            lead: "三條都滿足，卡片才顯示：",
            items: [
              "活動開放中[[2.2.2]]",
              "玩家符合參與條件[[2.4.5]]",
              "今天有配置獎勵（不是不發獎日）",
            ],
          },
          {
            type: "text",
            text: "各種情況下入口與詳情頁會怎樣[[4.0]]",
          },
        ],
      },
      {
        no: "4.3.5",
        title: "清單 · 多一欄 Status、換排序",
        blocks: [
          {
            type: "text",
            text: "① 多一欄 Status（最右邊）。每一筆一定是下面五種狀態之一：",
          },
          {
            type: "statuses",
            items: [
              {
                sample: "next",
                when: "現在輪到的這一筆（＝今天已用掉的次數 ＋ 1）。",
                look: "整列黃色高亮、白色粗字，左上角皇冠（照設計稿）。",
              },
              {
                sample: "locked",
                when: "還沒輪到的筆。",
                look: "一般樣式。",
              },
              {
                sample: "pending",
                when: "這一筆勾券送出了，充值還不知道成不成功。",
                look: "變灰（已用掉，照既有）。",
              },
              {
                sample: "success",
                when: "這一筆入帳成功、獎金已發出。₱X＝實際發出的獎金。",
                look: "變灰。只有圖示和金額，沒有文字。",
              },
              {
                sample: "failed",
                when: "這一筆券已用掉，但沒領到獎（充值失敗、同 IP 超限等）。",
                look: "變灰。",
              },
            ],
          },
          {
            type: "text",
            text: "② 排序：當前這一筆永遠在最上面，已用掉的往下排。",
          },
          {
            type: "table",
            head: ["由上到下", "放哪些筆"],
            rows: [
              { cells: ["第一列", "當前這一筆（Next）。"] },
              {
                cells: ["接著", "還沒輪到的（Locked），照筆數由小到大。"],
              },
              {
                cells: [
                  "最下面",
                  "已用掉的（Pending、綠色勾、Failed），照筆數由小到大。",
                ],
              },
            ],
          },
          {
            type: "text",
            text: "Deposit No. 欄照舊寫這一筆是第幾筆（1st、2nd…），不因為排序改變。",
          },
          { type: "text", text: "③ 一天裡清單怎麼變：" },
          {
            type: "steps",
            items: [
              {
                label: "今天還沒存",
                scene: "fresh",
                lines: ["第 1 筆 Next，其他 Locked。"],
              },
              {
                label: "勾券送出一筆",
                scene: "submitted",
                lines: [
                  "這一筆變 Pending，移到最下面；下一筆變 Next，排到第一列。",
                  "馬上更新（跟券面同步），不用重新整理。",
                ],
              },
              {
                label: "這一筆充值有結果",
                scene: "success",
                lines: [
                  "入帳成功 → Pending 換成綠色勾＋₱X。",
                  "沒領到獎 → Pending 換成 Failed。",
                ],
              },
              {
                label: "今天全部用完",
                scene: "done",
                lines: [
                  "沒有 Next，照第 1 筆到最後一筆排。",
                  "每一列都變灰，沒有黃色高亮、沒有皇冠；Status 照常（綠色勾＋₱X／Failed）。",
                  "上方兩格隱藏（照既有）。[[4.3.1]]",
                  "清單下面出現完成提示 Congrats on completing today's tasks!。",
                  "重置倒計時、Deposit 按鈕照常顯示。",
                ],
                note: "12/15 調整（照設計稿 OKF-2947）",
              },
              {
                label: "過了 00:00（GMT+8）",
                scene: "fresh",
                lines: ["換成新一天的後台配置，回到「今天還沒存」。"],
              },
            ],
          },
          {
            type: "text",
            text: "畫面：右側「畫面」每顆情境按鈕對應一種情況。",
          },
        ],
      },
      {
        no: "4.3.6",
        title: "重置倒計時",
        blocks: [
          {
            type: "text",
            text: "倒計時告訴玩家今天還剩多久，每天 00:00 重新倒數。",
          },
          {
            type: "template",
            lead: "文案 · 兩段",
            lines: ["Time Left {h}h {m}m", "Resets daily at 00:00"],
            vars: [
              {
                names: ["h", "m"],
                text: "還有幾小時、幾分；不補 0，不足 1 分鐘算 1 分鐘。",
              },
            ],
            example: "Time Left 10h 17m、Time Left 0h 20m。",
            foot: "不做多語系：所有語系都顯示這兩段英文。",
          },
          {
            type: "table",
            head: ["項目", "規則"],
            rows: [
              { cells: ["倒數到什麼時候", "下一個 00:00（GMT+8）。"] },
              {
                cells: [
                  "什麼時候更新",
                  "· 進到詳情頁 → 重新算一次。\n· 停在頁面上 → 每分鐘更新。\n· 倒數到 0 → 頁面自動刷新（照既有「停留跨日」），換成新一天的清單，重新倒數。",
                ],
              },
              {
                cells: ["什麼時候顯示", "有清單就顯示（含今天全部用完）。"],
                scene: "done",
              },
              {
                cells: [
                  "位置、樣式",
                  "卡片最上方（Bonus %／Max Bonus 兩格的上面，靠左），不能點。設計還沒定案，以實際設計稿為準；右側畫面只是示意。",
                ],
              },
            ],
          },
        ],
      },
      {
        no: "4.3",
        title: "既有規則",
        isLegacy: true,
        blocks: [
          {
            type: "table",
            head: ["小節", "既有規則"],
            rows: [
              {
                cells: [
                  "4.3.1 上方兩格",
                  "Bonus %、Max Bonus 都是當前這一筆的數值，跟著筆數換；今天全部用完 → 隱藏。",
                ],
              },
              {
                cells: [
                  "4.3.2 未登入時",
                  "沿用既有（見 v1 規格書 4.3.2）。\nBonus % 前面的 Up To 只有未登入才有。\nStatus 欄每一筆都顯示 Locked，一般樣式。",
                ],
                scene: "guest",
                note: "Status 欄那一句是 12/15 新增，照設計稿",
              },
              {
                cells: [
                  "4.3.1 今日逐筆清單",
                  "只列玩家自己生效等級今天能領的每一筆，一筆一列。",
                ],
              },
              {
                cells: [
                  "4.3.1 列的樣式",
                  "已用掉 → 變灰；今天全用完 → 每一列都變灰（沒有黃色、皇冠）、出現完成提示。\n當前這一筆的高亮本期改成黃色。[[4.3.5]]",
                ],
                note: "今天全用完那一句是 12/15 調整",
              },
              {
                cells: [
                  "4.3.1 停留跨日",
                  "停在詳情頁過了 00:00（GMT+8）→ 自動刷新。",
                ],
              },
            ],
          },
          {
            type: "text",
            text: "其餘見 v1 規格書（daily_spec.html）4.3.1、4.3.2。v1 4.3.4「當天不發獎」本期不適用（不發獎日進不了詳情頁）。[[4.3.3]]",
          },
        ],
      },
    ],
  },
  {
    no: "4.4",
    title: "翻譯",
    change: "含 v2 新增",
    summary:
      "本期新增 5 條文案，跟著玩家選的語系顯示。英文照寫，一字不改。\n另外調整 1 條第一期既有的文案（A142）：菲律賓語、宿霧語太長，改成直接用英文 Eligible Deposit；en、vi 不變。",
    items: [
      {
        no: "4.4",
        title: "新增與調整的文案",
        blocks: [
          {
            type: "table",
            head: ["key", "zh（位置）", "en", "ph", "vi", "ceb"],
            // prettier-ignore
            rows: [
              { cells: ["A156", "狀態\n詳情頁清單欄名 · 4.3.5", "Status", "Status", "Trạng thái", "Status"] },
              { cells: ["A157", "失敗\n詳情頁清單狀態 · 4.3.5", "Failed", "Nabigo", "Thất bại", "Napakyas"] },
              { cells: ["A158", "處理中\n詳情頁清單狀態 · 4.3.5", "Pending", "Nakabinbin", "Đang chờ", "Naghulat"] },
              { cells: ["A159", "下一筆\n詳情頁清單狀態 · 4.3.5", "Next", "Susunod", "Tiếp theo", "Sunod"] },
              { cells: ["A160", "已鎖定\n詳情頁清單狀態 · 4.3.5", "Locked", "Naka-lock", "Đã khóa", "Naka-lock"] },
              { cells: ["A142", "合格存款\n詳情頁清單欄名 · 4.3（第一期既有）", "Eligible Deposit", "Eligible Deposit", "Khoản nạp hợp lệ", "Eligible Deposit"], note: "12/15 調整：ph、ceb 改用英文" },
            ],
          },
          {
            type: "notes",
            items: [
              "A135 Deposit & Claim Your Bonus Now!（原本的 banner 固定文案）本期不再使用：發獎日 banner 改成動態文案，不發獎日 banner 不顯示。[[4.2.1]]",
              "存款頁 banner 的動態文案不做多語系，所有語系都顯示同一段英文，不在這張表。[[4.2.1]]",
              "已領到獎的那一筆顯示綠色勾＋金額，沒有文字，不用翻譯。[[4.3.5]]",
              "詳情頁的重置倒計時不做多語系，所有語系都顯示同一段英文，不在這張表。[[4.3.6]]",
              "次日提醒的標題與內容是後台配的，不做多語系，所有玩家收到同一段文字，不在這張表。[[2.8.1]]",
            ],
          },
          {
            type: "text",
            text: "既有文案 A136～A143，除 A142（見上表）外無調整。見 v1 規格書（daily_spec.html）4.4。",
          },
        ],
      },
    ],
  },
]
