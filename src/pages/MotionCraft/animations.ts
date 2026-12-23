import { EASE } from "@/constant/ease"
import type {
  MotionProps,
  TargetAndTransition,
  Transition,
  ValueAnimationTransition,
  Variants,
} from "framer-motion"

/** 分類篩選選中底：在選項間滑動 */
export const FILTER_INDICATOR_TRANSITION: Transition = {
  type: "spring",
  duration: 0.3,
  bounce: 0,
}

/** 箭頭鈕 hover 填色：同色系較亮的圓從正中心撐滿整顆按鈕，移開縮回比展開短 */
export const HOVER_FILL_VARIANTS: Variants = {
  rest: { scale: 0, transition: { duration: 0.2, ease: "easeIn" } },
  hover: { scale: 1, transition: { duration: 0.3, ease: EASE.power3Out } },
}

/** 箭頭鈕 hover 箭頭往右推一點，同主站活動卡 */
export const HOVER_FILL_ARROW_VARIANTS: Variants = {
  rest: { x: 0, transition: { duration: 0.2, ease: "easeOut" } },
  hover: { x: 3, transition: { duration: 0.2, ease: "easeOut" } },
}

/** 建立卡片：小卡從暗處淡入 → 停一拍 → 放大撐滿；關閉時先縮回小卡，散掉的部分在 SCSS */
export const POCKET_CARD_VARIANTS: Variants = {
  hidden: { opacity: 0, scale: 0.56 },
  open: {
    opacity: 1,
    scale: [0.56, 0.64, 0.64, 1],
    transition: {
      scale: {
        duration: 2.1,
        times: [0, 0.52, 0.76, 1],
        ease: ["easeOut", "linear", EASE.power3Out],
      },
      opacity: { duration: 1.1, ease: "linear" },
    },
  },
  closing: {
    opacity: 1,
    scale: 0.64,
    transition: { duration: 0.35, ease: EASE.power3Out },
  },
}

/** 平面按鈕按壓：向內縮 0.97，Emil Kowalski 的 :active scale 配方 */
export const PRESS_SCALE_TAP: TargetAndTransition = { scale: 0.97 }

/** 整張可點的大卡按壓：越大幅度越小，縮到 0.98 */
export const PRESS_CARD_TAP: TargetAndTransition = { scale: 0.98 }

/** 裁切容器內貼邊的按鈕按壓：只往內縮，不會被容器邊切到 */
export const PRESS_CLIPPED_TAP: TargetAndTransition = { scale: 0.96 }

/** 彈層配方：起點 0.93、原點綁觸發鈕（左上），退場比進場短 */
export const POPOVER_FROM_TRIGGER: MotionProps = {
  initial: { opacity: 0, scale: 0.93 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.2, ease: EASE.power3Out },
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    transition: { duration: 0.12, ease: "easeIn" },
  },
  style: { transformOrigin: "top left" },
}

/** 下拉面板基版：從上方落下，原點在頂緣，退場取進場六成 */
const buildDropdown = (duration: number): MotionProps => ({
  initial: { opacity: 0, y: -6, scale: 0.97 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration, ease: EASE.power3Out },
  },
  exit: {
    opacity: 0,
    y: -4,
    scale: 0.98,
    transition: { duration: duration * 0.6, ease: "easeIn" },
  },
  style: { transformOrigin: "top center" },
})

/** 下拉配方：180ms，手放開就到 */
export const DROPDOWN_FAST = buildDropdown(0.18)

/** 選中底滑動：連點時換目標立刻跟上 */
export const HIGHLIGHT_SLIDE_TRANSITION: Transition = {
  type: "spring",
  duration: 0.3,
  bounce: 0,
}

/** 鍵盤移選中：選中底瞬切 */
export const HIGHLIGHT_INSTANT_TRANSITION: Transition = { duration: 0 }

/** 可打斷位移配方：spring 前段走完大半，換目標立刻跟上，key 是 bounce */
export const RETARGET_SPRINGS: Record<number, Transition> = {
  0: { type: "spring", duration: 0.3, bounce: 0 },
  0.15: { type: "spring", duration: 0.3, bounce: 0.15 },
  0.3: { type: "spring", duration: 0.3, bounce: 0.3 },
}

/** 距離配方：時長隨格數開根號增加，index 是滑過的格數 */
export const DISTANCE_SPRINGS: Transition[] = Array.from(
  { length: 6 },
  (_, slots) => ({
    type: "spring",
    duration: Math.round((0.2 + 0.1 * Math.sqrt(slots)) * 100) / 100,
    bounce: 0,
  }),
)

/** 預備動作配方：先往內縮蓄力，再彈出落定 */
export const ANTICIPATION_SQUASH: MotionProps = {
  initial: { scale: 1 },
  animate: { scale: [1, 0.9, 1.12, 1] },
  transition: {
    duration: 0.6,
    times: [0, 0.25, 0.6, 1],
    ease: ["easeInOut", EASE.power3Out, "easeOut"],
  },
}

/** 跟隨重疊卡片：位移長曲線，淡入自己 0.3s 線性跑完 */
export const FOLLOW_CARD_ENTER: MotionProps = {
  initial: { opacity: 0, y: 48 },
  animate: { opacity: 1, y: 0 },
  transition: {
    duration: 0.8,
    ease: EASE.power3Out,
    opacity: { duration: 0.3, ease: "linear" },
  },
}

/** 跟隨重疊細節：卡片走到一半才起跑，比卡片晚一拍落定 */
export const FOLLOW_BADGE_LAG: MotionProps = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: {
    delay: 0.3,
    duration: 0.6,
    ease: EASE.power3Out,
    opacity: { delay: 0.3, duration: 0.2, ease: "linear" },
  },
}

/**
 * 卡片列表候選：
 * deal → 疊牌攤開
 * follow → 卡片上浮，獎勵與按鈕晚一拍
 **/
export type ListRecipeKey = "deal" | "follow"

/** 接續段排隊器：列表觸發時記下時刻，之後每張進視口的卡依進場順序領一個起跑時刻 */
export type ChainScheduler = {
  /** 列表進視口 */
  trigger: () => void
  /** 這張卡還要等幾秒：最早不早於 firstSlot，與前一張至少隔 stagger */
  delay: (index: number, firstSlot: number, stagger: number) => number
}

/** 建一個接續段排隊器，一個列表掛載一個 */
export const createChainScheduler = (): ChainScheduler => {
  /** 列表觸發時刻 */
  let triggeredAt: number | null = null
  /** 上一張領到的起跑時刻（秒，從列表觸發算起） */
  let lastStart = -Infinity
  /** 每張已領的起跑時刻：卡殼、獎勵、進度條會各問一次，同一張只排一次 */
  const starts = new Map<number, number>()
  return {
    trigger: () => {
      triggeredAt ??= performance.now()
    },
    delay: (index, firstSlot, stagger) => {
      const now =
        triggeredAt === null ? 0 : (performance.now() - triggeredAt) / 1000
      let start = starts.get(index)
      if (start === undefined) {
        start = Math.max(now, firstSlot, lastStart + stagger)
        starts.set(index, start)
        lastStart = start
      }
      return Math.max(0, start - now)
    },
  }
}

/** 卡片列表每張卡的 custom：列序與接續段排隊器 */
export type ListItemCustom = { index: number; chain: ChainScheduler }

/** 卡片列表一組編排：卡殼、獎勵與按鈕、進度條；stackDepth 之前跟著列表一起觸發，之後每張滾到才觸發 */
export type ListRecipe = {
  stackDepth: number
  card: Variants
  detail?: Variants
  bar: Variants
}

/** 列表進視口：探進 15% 才起跑，只播一次 */
export const LIST_VIEWPORT: MotionProps["viewport"] = {
  once: true,
  margin: "0px 0px -15% 0px",
}

/** 接續段每張卡進視口：露出三成就起跑，只播一次 */
export const LIST_CHAIN_VIEWPORT: MotionProps["viewport"] = {
  once: true,
  amount: 0.3,
}

/** 卡片列表錯拍 */
const LIST_STAGGER = 0.08

/** 秒數套上卡片列表的整體速度倍率 0.9：所有時長與錯拍一起縮放 */
export const tempo = (seconds: number) => seconds * 0.9

/** 牌疊張數：等於首屏看得到的張數，之後的卡改從上一張底下滑出，每張只走一格 */
const DEAL_STACK_DEPTH = 4

/** 牌疊外接續的錯拍，張數再多速度也一樣 */
const DEAL_CHAIN_STAGGER = tempo(0.05)

/** 牌疊先停一拍讓眼睛看到疊著，第一張才離開 */
const DEAL_HOLD = 0.2

/** 牌疊內的錯拍 */
const DEAL_STACK_STAGGER = 0.04

/** 接續段第一張的起跑時刻：牌疊最後一張起跑後再等 0.2，它大半到位、剛好蓋住底下那格 */
const DEAL_CHAIN_FIRST_SLOT = tempo(
  DEAL_HOLD + (DEAL_STACK_DEPTH - 1) * DEAL_STACK_STAGGER + 0.2,
)

/** 牌疊攤開的起跑：停一拍 → 牌疊內按列序錯拍 → 接續段依進場順序一張接一張 */
export const getDealDelay = ({ index, chain }: ListItemCustom) =>
  index < DEAL_STACK_DEPTH
    ? tempo(DEAL_HOLD + index * DEAL_STACK_STAGGER)
    : chain.delay(index, DEAL_CHAIN_FIRST_SLOT, DEAL_CHAIN_STAGGER)

/** 疊牌攤開每張卡的落定：牌疊的卡要飛一到三格，接續段只滑一格短一點才不會獨自拖尾；offset 讓整個列表晚一點起跑 */
export const getDealCardTransition = (
  custom: ListItemCustom,
  offset = 0,
): Transition => {
  const delay = getDealDelay(custom) + offset
  return {
    type: "spring",
    duration: tempo(custom.index < DEAL_STACK_DEPTH ? 0.6 : 0.45),
    bounce: 0,
    delay,
    opacity: { duration: tempo(0.2), ease: "linear", delay },
  }
}

/** 跟隨重疊的錯拍 */
const FOLLOW_STAGGER = tempo(0.08)

/** 跟隨重疊的起跑：牌疊張數內照錯拍，之後依進場順序以接續錯拍一張接一張 */
const getFollowDelay = ({ index, chain }: ListItemCustom) =>
  index < DEAL_STACK_DEPTH
    ? index * FOLLOW_STAGGER
    : chain.delay(index, DEAL_STACK_DEPTH * FOLLOW_STAGGER, DEAL_CHAIN_STAGGER)

/** 進度條從 0 長到實際長度，delay 由各候選按列序給 */
const buildListBar = (
  getDelay: (custom: ListItemCustom) => number,
): Variants => ({
  enter: { scaleX: 0 },
  settled: (custom: ListItemCustom) => ({
    scaleX: 1,
    transition: {
      duration: tempo(0.8),
      ease: EASE.power3Out,
      delay: getDelay(custom),
    },
  }),
})

/** 卡片列表編排共用的父層：只負責把 enter / settled 傳下去 */
export const LIST_DEMO_VARIANTS: Variants = { enter: {}, settled: {} }

/** 卡片列表現狀（XBomb 任務卡）：每張滾到才觸發，淡入、上浮 16、縮 0.97 軟彈簧，前 3 張錯拍，卡落定後進度條才長 */
export const LIST_BASELINE: ListRecipe = {
  stackDepth: 0,
  card: {
    enter: { opacity: 0, y: 16, scale: 0.97 },
    settled: ({ index }: ListItemCustom) => ({
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 170,
        damping: 26,
        delay: index < 3 ? index * LIST_STAGGER : 0,
      },
    }),
  },
  bar: {
    enter: { scaleX: 0 },
    settled: ({ index }: ListItemCustom) => ({
      scaleX: 1,
      transition: {
        duration: 0.8,
        ease: EASE.power3Out,
        delay: 0.3 + (index < 3 ? index * LIST_STAGGER : 0),
      },
    }),
  },
}

/** 卡片列表候選 */
export const LIST_RECIPES: Record<ListRecipeKey, ListRecipe> = {
  // 首屏幾張疊在第一張底下往下攤開；之後每張滾到才從上一張底下滑出一格
  deal: {
    stackDepth: DEAL_STACK_DEPTH,
    card: {
      enter: ({ index }: ListItemCustom) =>
        index < DEAL_STACK_DEPTH
          ? { y: `${-index * 100}%`, scale: 1 - index * 0.04, opacity: 1 }
          : { y: "-100%", scale: 0.96, opacity: 0 },
      settled: (custom: ListItemCustom) => ({
        y: 0,
        scale: 1,
        opacity: 1,
        transition: getDealCardTransition(custom),
      }),
    },
    bar: buildListBar((custom) => getDealDelay(custom) + tempo(0.35)),
  },
  // 卡殼上浮 48 長拖尾，獎勵與按鈕在卡走完大半時才起跑、晚一拍落定；首屏之後每張滾到才觸發
  follow: {
    stackDepth: DEAL_STACK_DEPTH,
    card: {
      enter: { opacity: 0, y: 48 },
      settled: (custom: ListItemCustom) => ({
        opacity: 1,
        y: 0,
        transition: {
          duration: tempo(0.8),
          ease: EASE.power3Out,
          delay: getFollowDelay(custom),
          opacity: {
            duration: tempo(0.3),
            ease: "linear",
            delay: getFollowDelay(custom),
          },
        },
      }),
    },
    detail: {
      enter: { opacity: 0, y: 14 },
      settled: (custom: ListItemCustom) => ({
        opacity: 1,
        y: 0,
        transition: {
          duration: tempo(0.6),
          ease: EASE.power3Out,
          delay: tempo(0.3) + getFollowDelay(custom),
          opacity: {
            duration: tempo(0.2),
            ease: "linear",
            delay: tempo(0.3) + getFollowDelay(custom),
          },
        },
      }),
    },
    bar: buildListBar((custom) => tempo(0.5) + getFollowDelay(custom)),
  },
}

/** 列表配方父層：只管節拍，delay / duration ≈ 1/7 才讀成波浪 */
export const CRAFT_LIST_VARIANTS: Variants = {
  enter: {},
  settled: { transition: { delayChildren: 0.1, staggerChildren: 0.12 } },
}

/** 列表配方子項：位移給足 48、power3Out 長尾落定，淡入自己 0.3s 線性跑完 */
export const CRAFT_ITEM_VARIANTS: Variants = {
  enter: { opacity: 0, y: 48 },
  settled: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: EASE.power3Out,
      opacity: { duration: 0.3, ease: "linear" },
    },
  },
}

/** 面板 tab 選中滑塊：在格間滑動 */
export const PANEL_TAB_INDICATOR_TRANSITION: Transition = {
  type: "spring",
  duration: 0.3,
  bounce: 0,
}

/** 面板底色：新底色疊在上層淡入 */
export const PANEL_BG_SHOW_TRANSITION: Transition = {
  duration: 0.25,
  ease: "linear",
}

/** 面板底色：最上層蓋滿後，底下各層瞬間撤掉 */
export const PANEL_BG_HIDE_TRANSITION: Transition = { duration: 0 }

/** 面板內容互換：新內容從前進方向推入，舊內容往同方向退出且更短，舊的淡完新的才淡入；direction 1 往右走、-1 往左走 */
export const PANEL_SLIDE_VARIANTS: Variants = {
  enter: (direction: number) => ({ opacity: 0, x: direction * 40 }),
  center: {
    opacity: 1,
    x: 0,
    transition: {
      delay: 0.09,
      duration: 0.35,
      ease: EASE.power3Out,
      opacity: { delay: 0.09, duration: 0.15, ease: "linear" },
    },
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction * -24,
    transition: {
      duration: 0.2,
      ease: EASE.power3Out,
      opacity: { duration: 0.09, ease: "linear" },
    },
  }),
}

/**
 * 表格進場候選：
 * rows → 逐列顯影（規範節奏）
 * blind → 捲簾拉下
 * roll → 數值接力
 * blindRoll → 捲簾拉下後數值接力
 **/
export type TableEnterKey = "rows" | "blind" | "roll" | "blindRoll"

/** 表格進場一組編排：表頭、表身內層、列、表尾；custom 是列序（表頭 0、列從 1、表尾最後） */
export type TableRecipe = {
  header: Variants
  body?: Variants
  row?: Variants
  footer: Variants
  /** 投注額從 0 滾到實際值，傳列序（從 0 起，等於列數時是表尾）與列數 */
  bet?: (index: number, total: number) => ValueAnimationTransition<number>
}

/** 逐列顯影：照規範下限，單列 0.55s、錯 0.075，位移長曲線、淡入分軌 */
const CRAFT_TABLE_ROW: Variants = {
  enter: { opacity: 0, y: 12 },
  settled: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: EASE.power3Out,
      delay: index * 0.075,
      opacity: { duration: 0.3, ease: "linear", delay: index * 0.075 },
    },
  }),
}

/** 表頭純淡入 */
const TABLE_HEADER_FADE: Variants = {
  enter: { opacity: 0 },
  settled: { opacity: 1, transition: { duration: 0.3, ease: "linear" } },
}

/** 捲簾起跑 */
const TABLE_BLIND_DELAY = 0.15

/** 捲簾拉下時長 */
const TABLE_BLIND_DURATION = 0.7

/** 表尾浮上的時刻 */
const TABLE_BLIND_FOOTER_DELAY = 0.6

/** 捲簾：表身整塊從表頭底下拉下來 */
const TABLE_BLIND_BODY: Variants = {
  enter: { y: "-100%" },
  settled: {
    y: 0,
    transition: {
      duration: TABLE_BLIND_DURATION,
      ease: EASE.power3Out,
      delay: TABLE_BLIND_DELAY,
    },
  },
}

/** 捲簾快收完時表尾浮上 */
const TABLE_BLIND_FOOTER: Variants = {
  enter: { opacity: 0, y: 8 },
  settled: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: EASE.power3Out,
      delay: TABLE_BLIND_FOOTER_DELAY,
      opacity: {
        duration: 0.25,
        ease: "linear",
        delay: TABLE_BLIND_FOOTER_DELAY,
      },
    },
  },
}

/** 數字比算出來的露出時刻提早起跑，吃掉曲線近似的誤差 */
const TABLE_BLIND_ROLL_LEAD = 0.05

/** 捲簾拉下時某一列從表頭底下露出來的時刻：最下面那列最先露出 */
const getBlindRevealTime = (index: number, total: number) =>
  TABLE_BLIND_DELAY +
  TABLE_BLIND_DURATION * (1 - Math.cbrt((index + 1) / total))

/** 表格進場候選 */
export const TABLE_RECIPES: Record<TableEnterKey, TableRecipe> = {
  rows: {
    header: CRAFT_TABLE_ROW,
    row: CRAFT_TABLE_ROW,
    footer: CRAFT_TABLE_ROW,
  },
  // 表頭先亮，表身整塊從表頭底下拉下來，列本身不動；捲簾快收完時表尾浮上
  blind: {
    header: TABLE_HEADER_FADE,
    body: TABLE_BLIND_BODY,
    footer: TABLE_BLIND_FOOTER,
  },
  // 捲簾拉下時每列一露出投注額就開始滾，由下往上；表尾浮上時才滾
  blindRoll: {
    header: TABLE_HEADER_FADE,
    body: TABLE_BLIND_BODY,
    footer: TABLE_BLIND_FOOTER,
    bet: (index, total) => ({
      duration: 0.9,
      ease: EASE.expoOut,
      delay:
        index >= total
          ? TABLE_BLIND_FOOTER_DELAY
          : Math.max(
              0,
              getBlindRevealTime(index, total) - TABLE_BLIND_ROLL_LEAD,
            ),
    }),
  },
  // 列快速整批淡入，投注額逐列從 0 滾到實際值當主角，表尾自己的投注額最後滾
  roll: {
    header: TABLE_HEADER_FADE,
    row: {
      enter: { opacity: 0 },
      settled: (index: number) => ({
        opacity: 1,
        transition: {
          duration: 0.3,
          ease: "linear",
          delay: 0.1 + index * 0.03,
        },
      }),
    },
    footer: {
      enter: { opacity: 0 },
      settled: (index: number) => ({
        opacity: 1,
        transition: {
          duration: 0.3,
          ease: "linear",
          delay: 0.1 + index * 0.03,
        },
      }),
    },
    bet: (index) => ({
      duration: 0.9,
      ease: EASE.expoOut,
      delay: 0.15 + index * 0.06,
    }),
  },
}

/** 表格換頁骨架層：點換頁立刻淡入蓋住舊資料，資料到了淡出 */
export const TABLE_PAGE_SKELETON: MotionProps = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.2, ease: "easeOut" },
}

/** 表格換頁每列的 custom：列序與換頁方向（1 下一頁、-1 上一頁） */
export type TablePageRowCustom = { index: number; direction: number }

/** 表格換頁候選：資料到了新列從前進方向錯開推入，下一頁從右、上一頁從左 */
export const TABLE_PAGE_PUSH_ROW: Variants = {
  enter: ({ direction }: TablePageRowCustom) => ({
    opacity: 0,
    x: direction * 24,
  }),
  settled: ({ index }: TablePageRowCustom) => ({
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.4,
      ease: EASE.power3Out,
      delay: index * 0.03,
      opacity: { duration: 0.2, ease: "linear", delay: index * 0.03 },
    },
  }),
}

/** 懸底按鈕收起與出現：往下沉出畫面，出現比收起慢一點 */
export const STICKY_CTA_DOCK_VARIANTS: Variants = {
  hidden: {
    y: "120%",
    opacity: 0,
    transition: { duration: 0.2, ease: "easeIn" },
  },
  shown: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.35,
      ease: EASE.power3Out,
      opacity: { duration: 0.15, ease: "linear" },
    },
  },
}

/** 假表格編排父層：只負責把 enter / settled 傳下去 */
export const TABLE_DEMO_VARIANTS: Variants = { enter: {}, settled: {} }
