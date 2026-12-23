import { BIOMETRIC_LOGIN_LOGIN } from "./contentLogin"
import { BIOMETRIC_LOGIN_SETUP } from "./contentSetup"
import type { BiometricLoginPickKey } from "./types"
import type { SpecSection } from "@/components/SpecPage/types"

/** 規格內容：指紋／面容快捷登錄 */
export const BIOMETRIC_LOGIN_SECTIONS: SpecSection<BiometricLoginPickKey>[] = [
  ...BIOMETRIC_LOGIN_SETUP,
  ...BIOMETRIC_LOGIN_LOGIN,
]
