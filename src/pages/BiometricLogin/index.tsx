import Screen from "./components/Screen"
import {
  BIOMETRIC_LOGIN_DEFAULT_SCENE,
  BIOMETRIC_LOGIN_KIND_TABS,
  BIOMETRIC_LOGIN_SCENES,
  getBiometricLoginSceneState,
  parseBiometricLoginPick,
} from "./constants"
import { BIOMETRIC_LOGIN_SECTIONS } from "./content"
import type { BiometricLoginKind, BiometricLoginPickKey } from "./types"
import MotionButton from "@/components/MotionButton"
import SpecPage from "@/components/SpecPage"
import { SPEC_NAV_MOVE } from "@/components/SpecPage/animations"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import { motion } from "framer-motion"
import { useId, useState } from "react"

/** 規格書：指紋／面容快捷登錄 */
const BiometricLogin = () => {
  /** 右側畫面目前連到哪一條規則 */
  const [sceneKey, setSceneKey] = useState<BiometricLoginPickKey>(
    BIOMETRIC_LOGIN_DEFAULT_SCENE,
  )
  /** 正在看指紋還是面容 */
  const [kind, setKind] = useState<BiometricLoginKind>("face")

  /** 分段切換的選中底 */
  const layoutId = useId()

  /** 目前的情境 */
  const { scene } = parseBiometricLoginPick(sceneKey)
  /** 目前的畫面狀態 */
  const state = getBiometricLoginSceneState(scene, kind)
  /** 管理後台的畫面不分指紋面容 */
  const isBackend = state.page === "admin" || state.page === "log"

  /** 切到某個畫面，再點一次正在顯示的那個 → 回到進頁面時的畫面 */
  const handlePick = useMemoizedFn((value: BiometricLoginPickKey) => {
    const next = value === sceneKey ? BIOMETRIC_LOGIN_DEFAULT_SCENE : value
    const picked = parseBiometricLoginPick(next)
    setSceneKey(next)
    if (picked.kind) setKind(picked.kind)
  })

  /** 換看指紋或面容，情境不變 */
  const handleSwitch = useMemoizedFn((next: BiometricLoginKind) => {
    setSceneKey(scene)
    setKind(next)
  })

  return (
    <SpecPage
      kicker="規格書"
      title="指紋／面容快捷登錄"
      lead="App 設置、登錄頁與管理後台"
      sections={BIOMETRIC_LOGIN_SECTIONS}
      scenes={BIOMETRIC_LOGIN_SCENES}
      sceneKey={sceneKey}
      onPick={handlePick}
      defaultScene={BIOMETRIC_LOGIN_DEFAULT_SCENE}
      actions={
        // 換看指紋或面容；管理後台沒有分種類
        <div className={clsx("specPage-seg", isBackend && "specPage-seg--off")}>
          {BIOMETRIC_LOGIN_KIND_TABS.map((tab) => (
            <MotionButton
              key={tab.value}
              className={clsx(
                "specPage-segItem",
                tab.value === kind && "specPage-segItem--active",
              )}
              disabled={isBackend}
              onClick={() => handleSwitch(tab.value)}
            >
              {tab.value === kind && (
                <motion.span
                  className="specPage-segBg"
                  layoutId={layoutId}
                  layoutDependency={kind}
                  transition={SPEC_NAV_MOVE}
                />
              )}
              <span className="specPage-segLabel">{tab.label}</span>
            </MotionButton>
          ))}
        </div>
      }
    >
      <Screen state={state} kind={kind} />
    </SpecPage>
  )
}

export default BiometricLogin
