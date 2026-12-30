import { toResultScene } from "../../ClaimResultDemo/plans/scenes"
import { dropToast } from "../../ClaimResultDemo/plans/shared"
import { DIM_PAGE } from "./shared"
import type { FeaturedWayPlan } from "./types"

/** 現在這版：按鈕鎖住但看不出變化，結果回來才開窗 */
export const NOW_WAY: FeaturedWayPlan = {
  isCarried: false,
  getGoAt: (replyMs) => replyMs,
  wait: () => ({}),
  open: () => toResultScene(DIM_PAGE),
  fail: () => toResultScene(dropToast(0)),
  getFailTiming: () => ({ toastMs: 0, readyMs: 0, doneMs: 350 }),
  rules: {
    wait: "- 按鈕鎖住，畫面沒有變化",
    open: "- 直接打開一鍵領取的窗，第一枚金幣照原本從等級牌掉下來",
    fail: "- 跳提示，按鈕解鎖",
  },
}
