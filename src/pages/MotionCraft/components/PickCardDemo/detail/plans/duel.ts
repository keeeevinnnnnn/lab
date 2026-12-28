import {
  cutTrack,
  moveTrack,
  TRACK_EASE,
  type TrackKey,
} from "../../../../tracks"
import type { PickAsk } from "../../constants"
import {
  createMinePick,
  createOtherPick,
  PICK_OTHER_SHADE,
} from "../../plans/common"
import type { PickCardMotion, PickPlan } from "../../plans/types"
import {
  finishPickPlan,
  getPickGoAt,
  PICK_EASE,
  PICK_LOSER_SHADE,
  returnPick,
} from "./shared"

const { out, inOut, sine } = TRACK_EASE

/** 撞在一起：先往外拉、再往中間撞、頂住；各在什麼時候（ms）、多遠（px）、歪幾度 */
const PULL = { at: 30, ms: 170, x: -9, tilt: -4 }
const CRASH = { ms: 300, x: 9, tilt: 4.5 }
const LOCK = { ms: 380, x: 6, tilt: 3 }
/** 頂住之後推來推去，一輪依序：多久推到（ms）、推往對手多遠（正的是自己占上風，1 是推到底） */
const PUSHES: [ms: number, reach: number][] = [
  [240, 1],
  [480, -0.8],
  [360, 0.6],
  [520, -1],
  [440, 0.8],
  [400, -0.5],
]
/** 推到底是多遠（px）、多歪幾度 */
const PUSH = { x: 12, tilt: 3 }
/** 推多久之後沒力氣、幅度剩多少 */
const TIRED = { at: 2500, reach: 0.6 }
/** 最早什麼時候翻，至少推到底一次（ms） */
const TURN_AT = LOCK.ms + PUSHES[0][0]
/** 翻開：先各退多遠（px）、退多久、翻一張多久、對手晚多久（ms）、彈多高 */
const TURN = { x: -6, backMs: 240, ms: 270, lag: 110, lift: 0.75 }
/** 兩張都翻開的時刻，從開始翻算起（ms） */
const OPEN_MS = 390
/** 大的衝過去：衝到哪（px）、多大、多久（ms）、停在哪（px）、多大 */
const CHARGE = { x: 14, scale: 1.09, ms: 90, restX: 3, restScale: 1.06 }
/** 小的被撞開：退多遠（px）、歪幾度、停在哪（px）、停下來歪幾度、多小 */
const KNOCK = { x: -21, tilt: -9, restX: -12, restTilt: -5, scale: 0.9 }

/** 結果還沒回來時怎麼做，給開發看的規則 */
export const DUEL_WAIT = `- 兩張各往外拉 ${-PULL.x}，衝到中間撞上，頂住不放
- 推來推去：往對手那邊推 ${PUSHES.map(([, reach]) => +(reach * PUSH.x).toFixed(1)).join("、")}，各花 ${PUSHES.map(([ms]) => ms).join("、")}，一直重複；兩張一起移
- 超過 ${TIRED.at}：幅度剩 ${TIRED.reach * 100}%
- 贏或輸：最早 ${TURN_AT} 開始翻，兩張各退 ${-TURN.x} 再翻，對手晚 ${TURN.lag}
- 都翻開後：大的衝過去、放大到 ${CHARGE.scale} 再停在 ${CHARGE.restScale}，把小的撞開；小的縮到 ${KNOCK.scale}、停下來歪 ${-KNOCK.restTilt} 度、變暗
- 沒領到：不翻，各自退回原位`

/** 頂著推的時候，某一刻起每一下推到哪 */
const getPushes = (until: number) => {
  const pushes: [ms: number, reach: number][] = []
  let at = LOCK.ms
  while (at < until) {
    const [ms, reach] = PUSHES[pushes.length % PUSHES.length]
    at += ms
    pushes.push([at, at > TIRED.at ? reach * TIRED.reach : reach])
  }
  return pushes
}

/** 兩張牌靠中間頂住，一直推到某一刻；side 是 1 自己那張、-1 對手那張 */
const pushPick = (side: 1 | -1, until: number): Partial<PickCardMotion> => {
  const pushes = getPushes(until)
  const lock = (key: "x" | "tilt", turn: number): TrackKey[] =>
    cutTrack(
      [
        [PULL.at, 0],
        [PULL.ms, PULL[key] * turn, out],
        [CRASH.ms, CRASH[key] * turn, PICK_EASE.fall],
        [LOCK.ms, LOCK[key] * turn, out],
        ...pushes.map(([ms, reach]): TrackKey => [
          ms,
          key === "x"
            ? LOCK.x + PUSH.x * reach * side
            : LOCK.tilt * side + PUSH.tilt * reach,
          sine,
        ]),
      ],
      until,
    )
  return {
    x: lock("x", 1),
    tilt: lock("tilt", side),
    scale: cutTrack(
      [
        [PULL.at, 1],
        [PULL.ms, 0.98, out],
        [CRASH.ms, 1.03, PICK_EASE.fall],
      ],
      until,
    ),
  }
}

/** 兩牌較勁：撞在一起頂著推 → 結果回來退開翻面 → 大的衝過去把小的撞開 */
export const buildDuel = (ask: PickAsk): PickPlan => {
  const { result } = ask
  const goAt = getPickGoAt(ask, TURN_AT)
  const mine = createMinePick(pushPick(1, goAt))
  const other = createOtherPick({
    ...pushPick(-1, goAt),
    shade: [
      [PULL.at, PICK_OTHER_SHADE],
      [PULL.ms, 0, out],
    ],
  })

  if (result === "failed")
    return finishPickPlan(ask, {
      mine: returnPick(mine, goAt, 200),
      other: returnPick(other, goAt, 200),
      openAt: goAt,
    })

  const openAt = goAt + OPEN_MS
  const hitAt = openAt + CHARGE.ms
  /** 一張牌退開、翻面，再照輸贏衝過去或被撞開 */
  const open = (
    motion: PickCardMotion,
    side: 1 | -1,
    isBigger: boolean,
  ): PickCardMotion => {
    const turnAt = goAt + (side === 1 ? 0 : TURN.lag)
    const turned: PickCardMotion = {
      ...motion,
      x: moveTrack(motion.x, goAt, TURN.backMs, TURN.x, inOut),
      tilt: moveTrack(motion.tilt, goAt, TURN.backMs, 0, inOut),
      scale: moveTrack(motion.scale, goAt, TURN.backMs, 1, inOut),
      angle: [
        [turnAt, 0],
        [turnAt + TURN.ms, 180 * side, PICK_EASE.flip],
      ],
      lift: [
        [turnAt, 0],
        [turnAt + TURN.ms * 0.48, TURN.lift, out],
        [turnAt + TURN.ms, 0, inOut],
      ],
    }
    if (isBigger)
      return {
        ...turned,
        x: [
          ...moveTrack(turned.x, openAt, CHARGE.ms, CHARGE.x, PICK_EASE.fall),
          [hitAt + 160, CHARGE.restX, out],
        ],
        scale: [
          ...moveTrack(
            turned.scale,
            openAt,
            CHARGE.ms,
            CHARGE.scale,
            PICK_EASE.fall,
          ),
          [hitAt + 160, CHARGE.restScale, out],
        ],
      }
    return {
      ...turned,
      x: [
        ...moveTrack(turned.x, hitAt, 110, KNOCK.x),
        [hitAt + 260, KNOCK.restX, inOut],
      ],
      tilt: [
        ...moveTrack(turned.tilt, hitAt, 110, KNOCK.tilt * side),
        [hitAt + 260, KNOCK.restTilt * side, inOut],
      ],
      scale: moveTrack(turned.scale, hitAt, 130, KNOCK.scale),
      shade: moveTrack(
        turned.shade,
        hitAt,
        130,
        side === 1 ? PICK_LOSER_SHADE.mine : PICK_LOSER_SHADE.other,
      ),
    }
  }

  return finishPickPlan(ask, {
    mine: open(mine, 1, result === "win"),
    other: open(other, -1, result === "lose"),
    openAt: hitAt + 80,
  })
}
