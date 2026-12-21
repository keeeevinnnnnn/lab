import { getMysteryBoxIntroEnd, getMysteryBoxShakeCycle } from "./animations"
import {
  MYSTERY_BOX_BOLT_COUNT,
  MYSTERY_BOX_PILL_COUNT,
  MYSTERY_BOX_WINDOW_MS,
} from "./constants"
import type { MysteryBoxConfig } from "./types"
import {
  formatPreviewSeconds as sec,
  type PreviewSegment as MysteryBoxSegment,
  type PreviewTrack as MysteryBoxTrack,
} from "@/components/MotionPreview"

/**
 * 時間軸的軌道：每一條的區間都由參數算出來，跟動畫用的是同一組數字。
 * 用在預覽頁的時間軸與時間表
 */
export const buildMysteryBoxTracks = (
  config: MysteryBoxConfig,
  withIntro: boolean,
): MysteryBoxTrack[] => {
  const { intro, rhythm, shake, ticker } = config
  const introEnd = getMysteryBoxIntroEnd(config)
  const tracks: MysteryBoxTrack[] = []

  if (withIntro) {
    /** 每台設備各一段，排在各自的細軌上 */
    const each = (offset: number, length: number): MysteryBoxSegment[] =>
      intro.deviceOrder.map((_, turn) => {
        const start = intro.deviceAt + turn * intro.deviceStagger + offset
        return [start, start + length, turn]
      })
    const boltEnd = intro.boltAt + (MYSTERY_BOX_BOLT_COUNT - 1) * 90 + 480
    // prettier-ignore
    tracks.push(
      { group: "進場", name: "標題落下", ease: "power3Out", segs: [[intro.titleAt, intro.titleAt + 800]] },
      { name: "閃電通電", ease: "閃兩下後常亮", segs: [[intro.boltAt, boltEnd]] },
      { name: "設備浮起", ease: "power3Out", segs: each(0, 800) },
      { name: "盲盒落入", ease: "backOut，略衝過頭", segs: each(intro.boxAfter, intro.boxDuration) },
      { name: "盒底光閃", ease: "ease-out", segs: each(intro.boxAfter + intro.boxDuration * 0.7, 450) },
      { name: "按鈕長出", ease: "power3Out", segs: each(intro.boxAfter + intro.pillAfter, 300) },
    )
  }

  // 盲盒抖動：四個盒子共用一個週期，一輪一輪往後排
  const boxCycle = getMysteryBoxShakeCycle(config)
  const boxStart = withIntro ? introEnd : rhythm.boxFirstDelay
  const shakes: MysteryBoxSegment[] = []
  for (let round = boxStart; round < MYSTERY_BOX_WINDOW_MS; round += boxCycle) {
    rhythm.boxOrder.forEach((_, turn) => {
      const start = round + turn * rhythm.boxStep
      shakes.push([start, start + shake.duration, turn])
    })
  }

  // 按鈕掃光：四個按鈕各自循環，起點錯開
  const sweepCycle = rhythm.sweepLap + rhythm.sweepRest
  const laps: MysteryBoxSegment[] = []
  for (let i = 0; i < MYSTERY_BOX_PILL_COUNT; i += 1) {
    const first = -sweepCycle * ((i * rhythm.sweepStagger) % 1)
    for (
      let start = first;
      start < MYSTERY_BOX_WINDOW_MS;
      start += sweepCycle
    ) {
      if (start + rhythm.sweepLap > 0)
        laps.push([Math.max(start, 0), start + rhythm.sweepLap, i])
    }
  }

  const tickerStart = withIntro ? intro.tickerAt : 0
  tracks.push(
    {
      group: "循環",
      key: "boxes",
      name: "盲盒抖動",
      segs: shakes,
      text: `${sec(boxStart)} s 起，每 ${sec(boxCycle)} s 一輪；四個盒子相隔 ${sec(rhythm.boxStep)} s，各抖 ${sec(shake.duration)} s`,
    },
    {
      key: "sweep",
      name: "按鈕掃光",
      segs: laps,
      text: `一圈 ${sec(rhythm.sweepLap)} s，休息 ${sec(rhythm.sweepRest)} s；相鄰按鈕錯開 ${rhythm.sweepStagger} 個週期`,
    },
    {
      key: "ticker",
      name: "中獎播報",
      soft: true,
      segs: [[tickerStart, MYSTERY_BOX_WINDOW_MS]],
      text: `${sec(tickerStart)} s 起，每秒走 ${ticker.speed} px，等速不停`,
    },
    {
      key: "lights",
      name: "燈光氛圍",
      soft: true,
      segs: [[0, MYSTERY_BOX_WINDOW_MS]],
      text: "一直在呼吸與搖擺，各盞燈週期不同",
    },
  )
  return tracks
}
