import balloonImg from "./images/covers/balloon.webp"
import boltImg from "./images/covers/bolt.webp"
import candyImg from "./images/covers/candy.webp"
import cardsImg from "./images/covers/cards.webp"
import cherryImg from "./images/covers/cherry.webp"
import chestImg from "./images/covers/chest.webp"
import cloverImg from "./images/covers/clover.webp"
import crownImg from "./images/covers/crown.webp"
import diceImg from "./images/covers/dice.webp"
import eggImg from "./images/covers/egg.webp"
import fishImg from "./images/covers/fish.webp"
import gemImg from "./images/covers/gem.webp"
import pinsImg from "./images/covers/pins.webp"
import planetImg from "./images/covers/planet.webp"
import rocketImg from "./images/covers/rocket.webp"
import sevenImg from "./images/covers/seven.webp"
import tilesImg from "./images/covers/tiles.webp"
import wheelImg from "./images/covers/wheel.webp"
import tabAllActiveImg from "./images/tab-all-active.png"
import tabAllImg from "./images/tab-all.png"
import tabArcadeActiveImg from "./images/tab-arcade-active.png"
import tabArcadeImg from "./images/tab-arcade.png"
import tabCasinoActiveImg from "./images/tab-casino-active.png"
import tabCasinoImg from "./images/tab-casino.png"
import tabNumericActiveImg from "./images/tab-numeric-active.png"
import tabNumericImg from "./images/tab-numeric.png"
import tabPeryaActiveImg from "./images/tab-perya-active.png"
import tabPeryaImg from "./images/tab-perya.png"
import tabSlotsActiveImg from "./images/tab-slots-active.png"
import tabSlotsImg from "./images/tab-slots.png"
import type { TargetAndTransition } from "framer-motion"

/** 遊戲分類 */
export type GameTab =
  "all" | "slots" | "perya" | "casino" | "arcade" | "numeric"

/** 一款遊戲 */
export type Game = {
  /** 封面 */
  cover: string
  /** 額外返水比例（%） */
  rate: number
  /** 返水金額 */
  amount: number
}

/** 遊戲分類頁籤 */
// prettier-ignore
export const GAME_TABS: { value: GameTab; label: string; iconImg: string; activeIconImg: string }[] = [
  { value: "all", label: "All", iconImg: tabAllImg, activeIconImg: tabAllActiveImg },
  { value: "slots", label: "Slots", iconImg: tabSlotsImg, activeIconImg: tabSlotsActiveImg },
  { value: "perya", label: "Perya", iconImg: tabPeryaImg, activeIconImg: tabPeryaActiveImg },
  { value: "casino", label: "Casino", iconImg: tabCasinoImg, activeIconImg: tabCasinoActiveImg },
  { value: "arcade", label: "Arcade", iconImg: tabArcadeImg, activeIconImg: tabArcadeActiveImg },
  { value: "numeric", label: "Numeric", iconImg: tabNumericImg, activeIconImg: tabNumericActiveImg },
]

/** 每一類有哪些遊戲，照比例由高到低；Numeric 沒有遊戲 */
// prettier-ignore
export const GAME_LISTS: Record<GameTab, Game[]> = {
  all: [
    { cover: gemImg, rate: 8.8, amount: 42.6 },
    { cover: sevenImg, rate: 8.5, amount: 38.25 },
    { cover: chestImg, rate: 8, amount: 36 },
    { cover: rocketImg, rate: 7.5, amount: 30 },
    { cover: tilesImg, rate: 7.2, amount: 28.8 },
    { cover: cherryImg, rate: 6.8, amount: 27.2 },
    { cover: crownImg, rate: 6.5, amount: 24.05 },
    { cover: candyImg, rate: 6, amount: 21 },
    { cover: diceImg, rate: 5.8, amount: 19.5 },
    { cover: planetImg, rate: 5.5, amount: 18.7 },
    { cover: fishImg, rate: 5, amount: 16.5 },
    { cover: boltImg, rate: 4.8, amount: 15.36 },
    { cover: wheelImg, rate: 4.5, amount: 13.05 },
    { cover: cloverImg, rate: 4, amount: 11.2 },
    { cover: cardsImg, rate: 3.5, amount: 9.1 },
    { cover: balloonImg, rate: 3, amount: 7.5 },
    { cover: pinsImg, rate: 2.5, amount: 5.75 },
    { cover: eggImg, rate: 2, amount: 4.2 },
  ],
  slots: [
    { cover: sevenImg, rate: 8.5, amount: 38.25 },
    { cover: cherryImg, rate: 6.8, amount: 27.2 },
    { cover: crownImg, rate: 6.5, amount: 24.05 },
    { cover: planetImg, rate: 5.5, amount: 18.7 },
    { cover: boltImg, rate: 4.8, amount: 15.36 },
    { cover: cloverImg, rate: 4, amount: 11.2 },
    { cover: balloonImg, rate: 3, amount: 7.5 },
    { cover: eggImg, rate: 2, amount: 4.2 },
  ],
  perya: [
    { cover: diceImg, rate: 5.8, amount: 19.5 },
    { cover: wheelImg, rate: 4.5, amount: 13.05 },
    { cover: pinsImg, rate: 2.5, amount: 5.75 },
    { cover: eggImg, rate: 2, amount: 4.2 },
  ],
  casino: [
    { cover: chestImg, rate: 8, amount: 36 },
    { cover: tilesImg, rate: 7.2, amount: 28.8 },
    { cover: diceImg, rate: 5.8, amount: 19.5 },
    { cover: wheelImg, rate: 4.5, amount: 13.05 },
    { cover: cardsImg, rate: 3.5, amount: 9.1 },
  ],
  arcade: [
    { cover: gemImg, rate: 8.8, amount: 42.6 },
    { cover: rocketImg, rate: 7.5, amount: 30 },
    { cover: candyImg, rate: 6, amount: 21 },
    { cover: fishImg, rate: 5, amount: 16.5 },
    { cover: boltImg, rate: 4.8, amount: 15.36 },
    { cover: balloonImg, rate: 3, amount: 7.5 },
    { cover: pinsImg, rate: 2.5, amount: 5.75 },
  ],
  numeric: [],
}

/** 所有遊戲最少返多少（%）& 今天可以拿到多少 */
export const GAME_BASE = { rate: 1.2, amount: 128.5 }

/** 按住一款遊戲：往中間縮 */
export const GAME_CARD_TAP: TargetAndTransition = { scale: 0.96 }

/** 一列幾款 */
export const GAME_COLS = 3
/** 第一屏露得出來的幾格，只有這幾格播進場 */
export const GAME_CELL_COUNT = 12
/** 對照頁的小格露得出來的幾格 */
export const GAME_MINI_CELL_COUNT = 6
/** 隔壁一欄、下一排離多遠（px） */
export const GAME_PITCH = { x: 110.67, y: 132 }

/** 比例寫成字 */
export const formatGameRate = (rate: number) => rate.toFixed(1)

/** 徽章上的數字由上到下：上一款的，沒有就空著 → 自己的 */
export const getGameRateRows = (rate: number, before?: number) => [
  before === undefined ? "" : formatGameRate(before),
  formatGameRate(rate),
]

/**
 * 什麼時候換上這批遊戲：
 * enter → 第一次進頁面
 * switch → 點了另一個分類
 **/
type GameMoment = "enter" | "switch"

/** 這一次的情況 */
export type GameAsk = {
  /** 什麼時候換上這批遊戲 */
  moment: GameMoment
  /** 多久才拿到（ms） */
  replyMs: number
  /** 換上哪些遊戲，空的就是這一類沒有遊戲 */
  games: Game[]
  /** 原本畫面上是哪些，第一次進頁面是空的 */
  before: Game[]
  /** 每一格的封面圖比遊戲晚多久才到（ms），一起到就是空的 */
  lags: number[]
}

/** 平常多久拿到遊戲（ms） */
export const GAME_REPLY_MS = 200
/** 網路慢的時候多久才拿到（ms） */
export const GAME_SLOW_REPLY_MS = 2000
/** 慢放的倍率 */
export const GAME_SLOW_RATE = 0.25
