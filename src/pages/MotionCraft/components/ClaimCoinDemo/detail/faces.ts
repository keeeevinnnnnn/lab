import type { ClaimPlan } from "./plans"
import { type ClaimAsk, readClaimTrack } from "./tracks"

/** 側到這個程度才看得到側邊：正面時留著，金幣中間會露出一條細線 */
const EDGE_SIN = 0.8

/** 某一毫秒看到的那一面 */
export type ClaimFace = {
  /** 是金幣，不是就是按鈕 */
  isCoin: boolean
  /** 正面朝前，不是就是背面 */
  isFront: boolean
  /** 側過來了，看得到側邊 */
  isSide: boolean
}

/** 每過一次側面就換一面 → 現在是第幾面 */
const getHalf = (angle: number) => Math.floor((angle + 90) / 180)

/**
 * 每一毫秒看到的是哪一面、是按鈕還是金幣。
 * 只在側過來、看不到面的時候換成金幣，換的那一下看不出來
 */
export const readClaimFaces = (
  plan: ClaimPlan,
  { replyMs, isClaimed }: ClaimAsk,
): ClaimFace[] => {
  const { decideAt, leaveAt, endAt, coinFrom } = plan
  const readAngle = readClaimTrack(plan.angle)
  /** 離開前最後朝前的是第幾面 */
  const finalHalf = getHalf(readAngle(leaveAt - 1))
  let half = 0
  let isCoin = false

  /** 換到這一面時，該不該是金幣 */
  const checkCoin = (ms: number) => {
    if (coinFrom === "early") return half > 0 && (isClaimed || ms < decideAt)
    if (!isClaimed) return false
    if (ms >= leaveAt) return true
    return ms >= replyMs && (coinFrom === "reply" || half >= finalHalf)
  }

  return Array.from({ length: Math.ceil(endAt) + 1 }, (_, ms) => {
    const angle = readAngle(ms)
    if (getHalf(angle) !== half) {
      half = getHalf(angle)
      isCoin = checkCoin(ms)
    }
    const radian = (angle * Math.PI) / 180
    return {
      isCoin,
      isFront: Math.cos(radian) >= 0,
      isSide: Math.abs(Math.sin(radian)) > EDGE_SIN,
    }
  })
}
