import { getBiometricLoginNumbers, getBiometricLoginPrompts } from "./constants"
import { BIOMETRIC_LOGIN_LOGIN } from "./contentLogin"
import { BIOMETRIC_LOGIN_SETUP } from "./contentSetup"
import type { BiometricLoginPickKey } from "./types"
import { getSpecSceneSources } from "@/components/SpecPage/constants"
import type { SpecItem, SpecSection } from "@/components/SpecPage/types"

/** 各章寫好的內容 */
const WRITTEN: SpecSection<BiometricLoginPickKey>[] = [
  ...BIOMETRIC_LOGIN_SETUP,
  ...BIOMETRIC_LOGIN_LOGIN,
]

/** 每一張畫面第一次出現在哪個小節 */
const SOURCES = getSpecSceneSources(WRITTEN)

/** 某一張畫面在哪個小節：有些只以「情境:種類」的寫法出現過 */
const getSourceNo = (scene: string) =>
  SOURCES.get(scene) ??
  [...SOURCES].find(([key]) => key.startsWith(`${scene}:`))?.[1]

/**
 * 兩張總表，放在第 1 章最後。
 * 內容不是手寫的：提示從示意畫面的資料取，數字從各章的文字找，
 * 前面的章節改了這裡會跟著變
 */
const SUMMARY_ITEMS: SpecItem<BiometricLoginPickKey>[] = [
  {
    no: "1.6",
    title: "彈窗提示一覽",
    isDigest: true,
    blocks: [
      {
        type: "text",
        text: "原文沒有這一節：把示意畫面上有的彈窗提示列在一起，以指紋版為準；沒做成畫面的提示不在這裡。按鈕欄寫「原文沒畫」的，是原文只有文字、沒有畫面。文案有疑問的整理在第 11 章，從[[11.2]]開始。",
      },
      {
        type: "table",
        head: ["提示", "按鈕", "在哪一節"],
        rows: getBiometricLoginPrompts().map((item) => ({
          cells: [
            item.text,
            item.buttons.join("、") || "原文沒畫",
            getSourceNo(item.scene) ? `[[${getSourceNo(item.scene)}]]` : "",
          ],
          scene: `${item.scene}:finger` as const,
        })),
      },
    ],
  },
  {
    no: "1.7",
    title: "帶數字的規則一覽",
    isDigest: true,
    blocks: [
      {
        type: "text",
        text: "原文沒有這一節：把各章裡帶「幾秒、幾次、幾項、幾種」的句子列在一起，句子照各章的寫法；數字沒有緊接這幾個單位的句子不在這裡。數字有疑問的整理在第 11 章，從[[11.3]]開始。",
      },
      {
        type: "table",
        head: ["數字", "原句", "在哪一節"],
        rows: getBiometricLoginNumbers(WRITTEN).map((item) => ({
          cells: [item.numbers.join("、"), item.line, `[[${item.no}]]`],
        })),
      },
    ],
  },
]

/** 規格內容：指紋／面容快捷登錄 */
export const BIOMETRIC_LOGIN_SECTIONS: SpecSection<BiometricLoginPickKey>[] =
  WRITTEN.map((section) =>
    section.no === "1"
      ? { ...section, items: [...section.items, ...SUMMARY_ITEMS] }
      : section,
  )
