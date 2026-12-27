/**
 * 領取送出後，後端怎麼回：
 * fast → 很快就領到
 * slow → 等一下才領到
 * fail → 沒領到
 **/
export type ClaimCoinReply = "fast" | "slow" | "fail"

/**
 * 任務卡的階段：
 * idle → 可以領
 * playing → 正在領
 * claimed → 已領
 **/
export type ClaimCoinPhase = "idle" | "playing" | "claimed"

/** 後端的三種回法，ms 是多久才回 */
// prettier-ignore
export const CLAIM_COIN_REPLIES: { value: ClaimCoinReply; label: string; note: string; ms: number }[] = [
  { value: "fast", label: "馬上領到", note: "變成金幣跳走，原位換成已領", ms: 200 },
  { value: "slow", label: "1.5 秒後領到", note: "還沒領到前，金幣在原地轉", ms: 1500 },
  { value: "fail", label: "沒領到", note: "金幣翻回按鈕，可以再按", ms: 1000 },
]

/** 金幣的厚度由幾層圓片疊出來，每一層離中心多遠 */
export const CLAIM_COIN_RIMS = [-1.5, -0.5, 0.5, 1.5]

/** 按重播、慢放或換回法後，隔多久自己按下去（ms） */
export const CLAIM_COIN_PRESS_MS = 400
/** 慢放的倍率 */
export const CLAIM_COIN_SLOW_RATE = 0.2
/** 領完多久後回到可以領的樣子（ms） */
export const CLAIM_COIN_RESET_MS = 2600
/** 沒領到的提示停多久（ms） */
export const CLAIM_COIN_TOAST_MS = 2400

/** 假請求：照選的回法過一段時間給結果，慢放時跟著變慢 */
export const requestClaimCoin = (value: ClaimCoinReply, rate: number) =>
  new Promise<boolean>((resolve) => {
    const ms = CLAIM_COIN_REPLIES.find((item) => item.value === value)?.ms ?? 0
    window.setTimeout(() => resolve(value !== "fail"), ms / rate)
  })
