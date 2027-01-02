import type { SpecHandoff, SpecHandoffMeta, SpecRole, SpecScope } from "./types"

/** 三個團隊，照面板上的順序 */
export const SPEC_ROLES: { value: SpecRole; label: string; desc: string }[] = [
  { value: "frontend", label: "前端", desc: "要改什麼、怎麼改、先別動的" },
  { value: "backend", label: "後端", desc: "要做的、要回答的" },
  { value: "qa", label: "QA", desc: "該看到什麼、不該變的、沒定案的" },
]

/** 每個團隊拿到的第一句 */
export const SPEC_ROLE_LEADS: Record<SpecRole, string> = {
  frontend: "照下面寫的改，沒列到的不要動。",
  backend: "這裡只有後端要做的與要回答的，其餘是前端的事。",
  qa: "照下面寫的驗，沒列到的不該變。",
}

/** 純文字檔的檔名 */
export const getSpecFileName = ({ no }: SpecScope) => `${no ?? "all"}.txt`

/** site → 網站的網址，結尾帶斜線 */
export const getSpecMeta = (
  { slug }: SpecHandoff,
  site: string,
  date: string,
): SpecHandoffMeta => ({
  page: `${site}#/${slug}`,
  files: `${site}spec/${slug}/`,
  date,
})
