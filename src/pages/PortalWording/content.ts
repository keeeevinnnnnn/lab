import { PORTAL_WORDING_PAGE_SECTIONS } from "./constants"
import { PORTAL_WORDING_COMMON } from "./contentCommon"
import { PORTAL_WORDING_DIFF } from "./contentDiff"
import { PORTAL_WORDING_FILES } from "./contentFiles"
import { PORTAL_WORDING_LANG } from "./contentLang"
import { PORTAL_WORDING_SKIP } from "./contentSkip"
import type { SpecSection } from "@/components/SpecPage/types"

/** 整份規格：語言切換 → 共同規則與選單 → 每一頁的字 → 改字清單 → 這次不做的 → 跟運營表格不一樣的 */
export const PORTAL_WORDING_SECTIONS: SpecSection[] = [
  ...PORTAL_WORDING_LANG,
  PORTAL_WORDING_COMMON,
  ...PORTAL_WORDING_PAGE_SECTIONS,
  ...PORTAL_WORDING_FILES,
  PORTAL_WORDING_SKIP,
  PORTAL_WORDING_DIFF,
]
