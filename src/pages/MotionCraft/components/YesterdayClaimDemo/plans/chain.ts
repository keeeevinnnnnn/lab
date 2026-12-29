import { cutTrack, loopTrack, type TrackKey } from "../../../tracks"
import {
  getYesterdayClosing,
  getYesterdayNames,
  showYesterdayToast,
  toYesterdayMotion,
  toYesterdayTrack,
  YESTERDAY_CLOSE_MS,
  YESTERDAY_REST,
} from "./shared"
import type {
  YesterdayAsk,
  YesterdayFrame,
  YesterdayMotion,
  YesterdayPart,
  YesterdayPlan,
  YesterdayPose,
  YesterdayScript,
} from "./types"
import { last, mapValues, uniq } from "lodash"

/** 沒領到：東西放回去之後，提示停多久才關窗（ms） */
const FAILED_HOLD_MS = 260

/** 整段流程要寫的內容，時刻都從那一段開始算起（ms） */
export type YesterdayFlow<Part extends string = YesterdayPart> = {
  /** 打開窗：readyAt 起可以按 */
  open: { script: YesterdayScript<Part>; readyAt: number; endAt: number }
  /** 按下去：endAt 之前就回來的，至少演到 minMs 才接結果 */
  press: { script: YesterdayScript<Part>; minMs: number; endAt: number }
  /** 還沒回來：一直重複同一輪 */
  wait: YesterdayScript<Part>
  /** 領到：一開始就把數字收走，readyAt 起可以按下一步 */
  claimed: { script: YesterdayScript<Part>; readyAt: number; endAt: number }
  /** 沒領到：東西放回原位，toastAt 跳提示 */
  failed: { script: YesterdayScript<Part>; toastAt: number }
}

/** 按下去的那一刻當成 0，窗還沒停好的就接著走完 */
const shiftTrack = (keys: TrackKey[], pressedMs: number): TrackKey[] => {
  const moved = keys.map(([ms, ...rest]): TrackKey => [ms - pressedMs, ...rest])
  const [endMs, value] = moved[moved.length - 1]
  return endMs > 0 ? moved : [[0, value]]
}

/** 從 at 那一刻起改走這一段，從當下的值接著動 */
const followTrack = (
  keys: TrackKey[],
  frames: YesterdayFrame[],
  name: keyof YesterdayPose,
  at: number,
): TrackKey[] => {
  const before = cutTrack(keys, at)
  const [, value] = before[before.length - 1]
  return [
    ...before,
    ...toYesterdayTrack(frames, name, value).map(([ms, ...rest]): TrackKey => [
      at + ms,
      ...rest,
    ]),
  ]
}

/** 一輪裡的某一個屬性：每一步花多久、走到多少 */
const toRound = (frames: YesterdayFrame[], name: keyof YesterdayPose) => {
  const end = last(frames.filter(([, pose]) => name in pose))?.[1][name]
  return toYesterdayTrack(frames, name, end ?? YESTERDAY_REST[name]).map(
    ([ms, ...rest], index): TrackKey => [
      ms - (frames[index - 1]?.[0] ?? 0),
      ...rest,
    ],
  )
}

/** 按下去 → 還沒回來一直重複 → 結果回來：每一段都從當下的樣子接著動 */
const chainScripts = (
  { open, press, wait }: YesterdayFlow<string>,
  result: YesterdayScript<string>,
  at: number,
  pressedMs: number,
): YesterdayPlan["motions"] => {
  const parts = uniq([press.script, wait, result].flatMap(Object.keys))
  const getMotion = (part: string): YesterdayMotion => {
    const opening = open.script[part]
    const pressing = press.script[part]
    const waiting = wait[part]
    const ending = result[part]
    const names = uniq(
      [opening, pressing, waiting, ending].flatMap(getYesterdayNames),
    )
    const getKeys = (name: keyof YesterdayPose) => {
      // 開窗時沒出現的東西，平常是看不見的
      const rest = name === "opacity" && !opening ? 0 : YESTERDAY_REST[name]
      const has = (frames?: YesterdayFrame[]): frames is YesterdayFrame[] =>
        getYesterdayNames(frames).includes(name)
      let keys: TrackKey[] = has(opening)
        ? shiftTrack(toYesterdayTrack(opening, name, rest), pressedMs)
        : [[0, rest]]
      if (has(pressing)) keys = followTrack(keys, pressing, name, 0)
      if (has(waiting))
        keys = loopTrack(
          cutTrack(keys, press.endAt),
          toRound(waiting, name),
          at,
        )
      return has(ending) ? followTrack(keys, ending, name, at) : keys
    }
    return Object.fromEntries(names.map((name) => [name, getKeys(name)]))
  }
  return Object.fromEntries(parts.map((part) => [part, getMotion(part)]))
}

/** 按下 CLAIM 之後的時間表 */
const buildClaim = (
  flow: YesterdayFlow<string>,
  { replyMs, isClaimed, pressedMs = flow.open.endAt }: YesterdayAsk,
): YesterdayPlan => {
  const { press, claimed, failed } = flow
  const at = Math.max(replyMs, press.minMs)
  if (isClaimed)
    return {
      motions: chainScripts(flow, claimed.script, at, pressedMs),
      gatherAt: at,
      readyAt: at + claimed.readyAt,
      endAt: at + claimed.endAt,
    }
  const closeAt = failed.toastAt + FAILED_HOLD_MS
  const closing = getYesterdayClosing(closeAt)
  return {
    motions: {
      ...chainScripts(flow, { ...failed.script, ...closing }, at, pressedMs),
      toast: showYesterdayToast(at + failed.toastAt),
    },
    endAt: at + closeAt + YESTERDAY_CLOSE_MS,
  }
}

/** 打開窗的時間表 */
const buildOpen = ({ open }: YesterdayFlow<string>): YesterdayPlan => ({
  motions: mapValues(open.script, (frames = []) => toYesterdayMotion(frames)),
  readyAt: open.readyAt,
  endAt: open.endAt,
})

/** 整段流程寫好的內容 → 打開窗的時間表 & 按下 CLAIM 之後的時間表 */
export const defineYesterdayFlow = <Part extends string = YesterdayPart>(
  flow: YesterdayFlow<Part>,
) => ({
  open: buildOpen(flow),
  claim: (ask: YesterdayAsk) => buildClaim(flow, ask),
})
