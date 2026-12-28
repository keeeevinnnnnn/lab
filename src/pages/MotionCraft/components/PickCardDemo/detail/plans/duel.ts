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
  getPickHopKeys,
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
/** 頂著直接翻：翻一張多久、對手晚多久（ms）、彈多高 */
const TURN = { ms: 270, lag: 110, lift: 0.75 }
/** 大的順勢推過去：從開始翻算起什麼時候、多久（ms），推到哪（px）、歪幾度、多大；再用多久（ms）站回哪（px） */
const SHOVE = {
  at: 350,
  ms: 170,
  x: 15,
  tilt: 5,
  scale: 1.07,
  restMs: 180,
  restX: 3,
}
/** 小的同時被推開：多久（ms）、退到哪（px）、歪幾度、多小；停在哪（px）、停下來歪幾度 */
const GIVE = { ms: 200, x: -18, tilt: -6, scale: 0.9, restX: -12, restTilt: -3 }

/** 結果還沒回來時怎麼做，給開發看的規則 */
export const DUEL_WAIT = `- 兩張各往外拉 ${-PULL.x}px，衝到中間撞上，頂住不放
- 推來推去：往對手那邊推 ${PUSHES.map(([, reach]) => +(reach * PUSH.x).toFixed(1)).join("、")}px，各花 ${PUSHES.map(([ms]) => ms).join("、")}，一直重複；兩張一起移
- 超過 ${TIRED.at}：幅度剩 ${TIRED.reach * 100}%
- 贏或輸：最早 ${TURN_AT} 開始翻。不先退開，頂著直接翻，對手晚 ${TURN.lag}
- 開始翻之後 ${SHOVE.at}，牌快攤平時大的順勢往前推 ${SHOVE.ms}，放大到 ${SHOVE.scale}；小的同一刻被推開，縮到 ${GIVE.scale}、變暗，停下來還歪 ${-GIVE.restTilt} 度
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

/** 兩牌較勁：撞在一起頂著推 → 結果回來頂著翻面 → 大的順勢把小的推開 */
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

  const shoveAt = goAt + SHOVE.at
  /** 一張牌頂著翻面，再照輸贏推過去或被推開 */
  const open = (
    motion: PickCardMotion,
    side: 1 | -1,
    isBigger: boolean,
  ): PickCardMotion => {
    const turnAt = goAt + (side === 1 ? 0 : TURN.lag)
    const turned: PickCardMotion = {
      ...motion,
      x: moveTrack(motion.x, goAt, TURN.ms, LOCK.x, inOut),
      tilt: moveTrack(motion.tilt, goAt, TURN.ms, LOCK.tilt * side, inOut),
      scale: moveTrack(motion.scale, goAt, TURN.ms, 1, inOut),
      angle: [
        [turnAt, 0],
        [turnAt + TURN.ms, 180 * side, PICK_EASE.flip],
      ],
      lift: getPickHopKeys(turnAt, TURN.lift, TURN.ms),
    }
    const { flip } = PICK_EASE
    if (isBigger) {
      const restAt = shoveAt + SHOVE.ms + SHOVE.restMs
      return {
        ...turned,
        x: [
          ...moveTrack(turned.x, shoveAt, SHOVE.ms, SHOVE.x, flip),
          [restAt, SHOVE.restX, inOut],
        ],
        tilt: [
          ...moveTrack(turned.tilt, shoveAt, SHOVE.ms, SHOVE.tilt * side, flip),
          [restAt, 0, inOut],
        ],
        scale: moveTrack(turned.scale, shoveAt, SHOVE.ms, SHOVE.scale, flip),
      }
    }
    const { mine: mineShade, other: otherShade } = PICK_LOSER_SHADE
    const loserShade = side === 1 ? mineShade : otherShade
    const restAt = shoveAt + GIVE.ms + SHOVE.restMs
    return {
      ...turned,
      x: [
        ...moveTrack(turned.x, shoveAt, GIVE.ms, GIVE.x, flip),
        [restAt, GIVE.restX, inOut],
      ],
      tilt: [
        ...moveTrack(turned.tilt, shoveAt, GIVE.ms, GIVE.tilt * side, flip),
        [restAt, GIVE.restTilt * side, inOut],
      ],
      scale: moveTrack(turned.scale, shoveAt, GIVE.ms, GIVE.scale, flip),
      shade: moveTrack(turned.shade, shoveAt, GIVE.ms, loserShade, flip),
    }
  }

  return finishPickPlan(ask, {
    mine: open(mine, 1, result === "win"),
    other: open(other, -1, result === "lose"),
    openAt: shoveAt + 100,
  })
}
