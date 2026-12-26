import { WEEKLY_PASS_BACK } from "./contentBack"
import { WEEKLY_PASS_FRONT } from "./contentFront"
import { WEEKLY_PASS_OPEN } from "./contentOpen"
import { WEEKLY_PASS_POPUPS } from "./contentPopups"
import { WEEKLY_PASS_RULES } from "./contentRules"
import type { WeeklyPassSceneKey } from "./types"
import type { SpecSection } from "@/components/SpecPage/types"

/** 規格內容：總覽與規則 → 前台 → 後台 → 待確認、提案與先定的做法 */
export const WEEKLY_PASS_SECTIONS: SpecSection<WeeklyPassSceneKey>[] = [
  ...WEEKLY_PASS_RULES,
  ...WEEKLY_PASS_FRONT,
  ...WEEKLY_PASS_POPUPS,
  ...WEEKLY_PASS_BACK,
  ...WEEKLY_PASS_OPEN,
]
