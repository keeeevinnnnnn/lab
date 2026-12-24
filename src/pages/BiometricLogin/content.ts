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

/**
 * 兩張總表，放在第 1 章最後。
 * 內容不是手寫的：提示從示意畫面的資料取，數字從各章的文字找，
 * 前面的章節改了這裡會跟著變
 */
const SUMMARY_ITEMS: SpecItem<BiometricLoginPickKey>[] = [
  {
    no: "1.6",
    title: "全部的彈窗提示",
    blocks: [
      {
        type: "text",
        text: "原文沒有這一節：把各章畫面上的彈窗提示列在一起，以指紋版為準。按鈕欄寫「原文沒畫」的，是原文只有文字、沒有畫面。",
      },
      {
        type: "table",
        head: ["提示", "按鈕", "在哪一節"],
        rows: getBiometricLoginPrompts().map((item) => ({
          cells: [
            item.text,
            item.buttons.join("、") || "原文沒畫",
            SOURCES.has(item.scene) ? `[[${SOURCES.get(item.scene)}]]` : "",
          ],
          scene: `${item.scene}:finger` as const,
        })),
      },
    ],
  },
  {
    no: "1.7",
    title: "全部帶數字的規則",
    blocks: [
      {
        type: "text",
        text: "原文沒有這一節：把各章提到秒數、次數、項數的句子列在一起，句子照各章的寫法。",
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
