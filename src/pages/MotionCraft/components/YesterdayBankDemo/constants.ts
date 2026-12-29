import {
  YESTERDAY_NORMAL,
  type YesterdayTrial,
} from "../YesterdayClaimDemo/constants"
import { formatThousand } from "@/utils/tool"

/** 平常的播法：0.3 秒回來，領到 */
export const BANK_NORMAL: YesterdayTrial = {
  ...YESTERDAY_NORMAL,
  note: "金幣先投進小豬，錢到了數字才一個一個跟著跳進去，小豬吃胖再吞下去。",
}

/** 旁欄可以選的其他播法 */
export const BANK_TRIALS: YesterdayTrial[] = [
  { ...BANK_NORMAL, label: "慢放", rate: 0.25 },
  {
    ...BANK_NORMAL,
    label: "大金額",
    amount: 1000000,
    note: "₱1,000,000 也是同一段時間吃完，小豬胖的程度也一樣。",
  },
  {
    ...BANK_NORMAL,
    label: "等 3 秒",
    replyMs: 3000,
    note: "後端 3 秒才回來：金額先不動，小豬搖一搖聽裡面的聲音。",
  },
  {
    ...BANK_NORMAL,
    label: "沒領到",
    isClaimed: false,
    note: "小豬把金幣吐回來，金額還在，跳一則提示，再關窗。",
  },
]

/** 金額拆成一格一格：₱ 自己一格，逗號跟著前一個數字 */
export const getBankLetters = (amount: number) =>
  `₱${formatThousand(amount, 0)}`.match(/[^,],?/g) ?? []
