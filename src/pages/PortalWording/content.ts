import { PORTAL_WORDING_PAGE_SECTIONS } from "./constants"
import { PORTAL_WORDING_COMMON } from "./contentCommon"
import { PORTAL_WORDING_DECIDED } from "./contentDecided"
import { PORTAL_WORDING_FILES } from "./contentFiles"
import { PORTAL_WORDING_LANG } from "./contentLang"
import { PORTAL_WORDING_OPEN } from "./contentOpen"
import type { SpecSection } from "@/components/SpecPage/types"

/** 整份規格：語言切換 → 共同規則與選單 → 每一頁的字 → 改字清單 → 待確認 → 沒意見就照做的 */
export const PORTAL_WORDING_SECTIONS: SpecSection[] = [
  ...PORTAL_WORDING_LANG,
  PORTAL_WORDING_COMMON,
  ...PORTAL_WORDING_PAGE_SECTIONS,
  ...PORTAL_WORDING_FILES,
  PORTAL_WORDING_OPEN,
  PORTAL_WORDING_DECIDED,
]
