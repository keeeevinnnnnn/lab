import {
  createTrackPlayer,
  formatTrack,
  TRACK_EASE,
  type TrackKey,
} from "../../tracks"
import { formatThousand } from "@/utils/tool"
import { range } from "lodash"

/** 金幣碰到看板的那一下 */
export type FlightHit = {
  /** 打在哪裡：金額、金額左邊那堆金幣 */
  spot: "amount" | "pile"
  /** 看板被推多遠，往上是負的（px） */
  kick: number
  /** 金額放到多大 */
  punch: number
}

/** 金額跑上去要多久（ms） */
export const FLIGHT_ROLL_MS = 460
/** 金額跑上去切成幾格 */
const ROLL_STEPS = 16
/** 看板與角色全部停下來要多久（ms） */
export const FLIGHT_LAND_MS = 760

/** 金額從多少跑到多少，每一格是什麼字；前面快後面慢 */
export const getFlightRoll = (from: number, to: number) =>
  range(ROLL_STEPS + 1).map((step) => {
    const done = 1 - (1 - step / ROLL_STEPS) ** 3
    return `₱${formatThousand(from + (to - from) * done)}`
  })

/** 碰到看板之後，看板上每一樣東西的軌道 */
type FlightLanding = {
  /** 金額跑到第幾格 */
  row: TrackKey[]
  /** 金額多大 */
  amount: TrackKey[]
  /** 看板往下移多少 */
  board?: TrackKey[]
  /** 碰到的地方亮一下 */
  light?: { opacity: TrackKey[]; scale: TrackKey[] }
  /** 角色：往下移多少、多寬、多高 */
  figure?: { y: TrackKey[]; wide: TrackKey[]; tall: TrackKey[] }
}

/**
 * 在 at 那一刻碰到看板：金額脹一下並往上跑、看板被推一下、碰到的地方亮一下、角色跳一下。
 * 沒有給怎麼撞的，只有金額直接換成新的、脹一下
 */
export const buildFlightLanding = (
  hit: FlightHit | undefined,
  at: number,
): FlightLanding => {
  if (!hit)
    return {
      row: [
        [0, 0],
        [at, ROLL_STEPS, TRACK_EASE.step],
      ],
      amount: [
        [0, 1],
        [at, 1],
        [at + 133, 1.24, TRACK_EASE.quadOut],
        [at + 380, 1, TRACK_EASE.inOut],
      ],
    }
  return {
    row: [
      [0, 0],
      ...range(1, ROLL_STEPS + 1).map((step): TrackKey => [
        at + (FLIGHT_ROLL_MS / ROLL_STEPS) * step,
        step,
        TRACK_EASE.step,
      ]),
    ],
    amount: [
      [0, 1],
      [at, 1],
      [at + 90, hit.punch, TRACK_EASE.quadOut],
      [at + FLIGHT_ROLL_MS, 1, TRACK_EASE.inOut],
    ],
    board: [
      [0, 0],
      [at, 0],
      [at + 60, hit.kick, TRACK_EASE.quadOut],
      [at + 190, -hit.kick * 0.25, TRACK_EASE.inOut],
      [at + 320, 0, TRACK_EASE.inOut],
    ],
    light: {
      opacity: [
        [0, 0],
        [at, 0.95, TRACK_EASE.step],
        [at + 340, 0, TRACK_EASE.quadOut],
      ],
      scale: [
        [0, 0.4],
        [at, 0.4],
        [at + 340, 1.5, TRACK_EASE.power3Out],
      ],
    },
    figure: {
      y: [
        [0, 0],
        [at + 170, 0],
        [at + 330, -11, TRACK_EASE.quadOut],
        [at + 490, 0, TRACK_EASE.quadIn],
      ],
      wide: [
        [0, 1],
        [at + 40, 1],
        [at + 160, 1.04, TRACK_EASE.sine],
        [at + 260, 0.98, TRACK_EASE.quadOut],
        [at + 490, 1, TRACK_EASE.sine],
        [at + 550, 1.03, TRACK_EASE.quadOut],
        [at + FLIGHT_LAND_MS, 1, TRACK_EASE.sine],
      ],
      tall: [
        [0, 1],
        [at + 40, 1],
        [at + 160, 0.93, TRACK_EASE.sine],
        [at + 260, 1.03, TRACK_EASE.quadOut],
        [at + 490, 1, TRACK_EASE.sine],
        [at + 550, 0.96, TRACK_EASE.quadOut],
        [at + FLIGHT_LAND_MS, 1, TRACK_EASE.sine],
      ],
    },
  }
}

type LandingSceneOptions = {
  /** 看板在裡面的那個畫面 */
  stage: HTMLElement
  /** 怎麼撞 */
  hit?: FlightHit
  /** 碰到看板或金幣飛走的時刻（ms） */
  at: number
  /** 全部播完（ms） */
  endAt: number
  /** 登記動畫 */
  track: (animation: Animation) => void
}

/** 看板從碰到的那一刻開始動 */
export const buildLandingScene = ({
  stage,
  hit,
  at,
  endAt,
  track,
}: LandingSceneOptions) => {
  const play = createTrackPlayer({ stage, endAt, track })
  const { row, amount, board, light, figure } = buildFlightLanding(hit, at)
  play(".rewardBoard-strip", { row }, (value) => ({
    transform: `translateY(${(-100 * value.row) / (ROLL_STEPS + 1)}%)`,
  }))
  play(".rewardBoard-amount", { amount }, (value) => ({
    transform: `scale(${value.amount})`,
  }))
  if (board)
    play(".rewardBoard-body", { board }, (value) => ({
      transform: `translateY(${value.board}px)`,
    }))
  if (light)
    play(`.rewardBoard-light--${hit?.spot}`, light, (value) => ({
      opacity: value.opacity,
      transform: `scale(${value.scale})`,
    }))
  if (figure)
    play(".rewardBoard-figure", figure, (value) => ({
      transform: `translateY(${value.y}px) scale(${value.wide}, ${value.tall})`,
    }))
}

/** 金幣飛走的那一刻，看板的待領金額換成剩下的 */
export const buildUnclaimedScene = ({
  stage,
  at,
  endAt,
  track,
}: Omit<LandingSceneOptions, "hit">) => {
  const play = createTrackPlayer({ stage, endAt, track })
  const swap = (name: string, from: number, to: number) =>
    play(
      `.missionBoard-unclaimed--${name}`,
      {
        opacity: [
          [0, from],
          [at, to, TRACK_EASE.step],
        ],
      },
      (value) => value,
    )
  swap("before", 1, 0)
  swap("after", 0, 1)
}

/** 看板每一樣東西的時間，寫成給開發看的文字，從入帳算起 */
export const formatLanding = (hit?: FlightHit) => {
  const { amount, board, light, figure } = buildFlightLanding(hit, 0)
  return [
    "看板，從入帳算起",
    hit
      ? `金額跑上去\n- 0～${FLIGHT_ROLL_MS}：從原本的數跑到新的數，前面快後面慢，還差的 =（1 − 進度）的 3 次方`
      : "金額\n- 0：瞬間換成新的數",
    ...formatTrack("金額：大小，右邊不動往左長", amount),
    ...(board ? formatTrack("看板整張：上下位移（px）", board) : []),
    ...(light
      ? [
          ...formatTrack("落點的光：不透明度", light.opacity),
          ...formatTrack("落點的光：大小", light.scale),
        ]
      : []),
    ...(figure
      ? [
          "下面三條的「角色」是看板上的人物或金幣堆，都沒有就整段不做",
          ...formatTrack("角色：上下位移（px）", figure.y),
          ...formatTrack("角色：寬，底邊不動", figure.wide),
          ...formatTrack("角色：高，底邊不動", figure.tall),
        ]
      : []),
  ]
}
