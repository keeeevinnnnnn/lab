import { getSpecTextFiles } from "@/components/SpecPage/handoff/files"
import type { SpecTextSource } from "@/components/SpecPage/handoff/types"
import { PORTAL_BRIEF } from "@/pages/PortalWording/brief"
import { PORTAL_WORDING_SECTIONS } from "@/pages/PortalWording/content"
import { PORTAL_HANDOFF } from "@/pages/PortalWording/handoff"

/** 有純文字網址的規格書，新增一份就加一筆 */
const SPEC_TEXTS: SpecTextSource[] = [
  {
    title: PORTAL_BRIEF.headline,
    sections: PORTAL_WORDING_SECTIONS,
    handoff: PORTAL_HANDOFF,
  },
]

/** 每一份規格書的純文字檔，打包與本機預覽時由 spec-texts.ts 取用 */
export const getSpecTexts = (site: string, date: string) =>
  SPEC_TEXTS.flatMap((spec) => getSpecTextFiles(spec, site, date))
