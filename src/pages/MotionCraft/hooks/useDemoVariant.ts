import { DemoCardMetaContext } from "../components/DemoCard"
import {
  getMotionCraftVariantFromUrl,
  setMotionCraftCardToUrl,
} from "../constants"
import { useMemoizedFn } from "ahooks"
import { useContext, useState } from "react"

/**
 * 一張卡片目前看的是哪一版。
 * 開頁時網址有指定就用網址的，換版本時把新的版本寫回網址。
 * options → 這張卡的版本清單
 * fallback → 網址沒指定時的版本
 */
const useDemoVariant = <T extends string>(
  options: { value: T; label: string }[],
  fallback: T,
) => {
  /** 這張卡的編號與網址名字 */
  const meta = useContext(DemoCardMetaContext)
  /** 目前的版本 */
  const [variant, setVariant] = useState<T>(() => {
    const fromUrl = getMotionCraftVariantFromUrl(meta?.name ?? "")
    return options.find((option) => option.value === fromUrl)?.value ?? fallback
  })

  /** 目前版本的名稱 */
  const variantLabel =
    options.find((option) => option.value === variant)?.label ?? ""

  /** 換版本 → 寫回網址 */
  const changeVariant = useMemoizedFn((value: T) => {
    setVariant(value)
    if (meta) setMotionCraftCardToUrl(meta.name, value)
  })

  return { variant, variantLabel, changeVariant }
}

export default useDemoVariant
