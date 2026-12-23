import { DemoCardMetaContext } from "../components/DemoCard"
import { MOTION_CRAFT_VARIANT_PARAM } from "../constants"
import { useMemoizedFn } from "ahooks"
import { useContext, useState } from "react"
import { useSearchParams } from "react-router-dom"

/**
 * 一張卡片目前看的是哪一版。
 * 單件頁：版本就是網址上的那一個，換版本等於改網址。
 * 全部一起看的頁：版本記在卡片自己身上，不碰網址。
 * options → 這張卡的版本清單
 * fallback → 沒指定時的版本
 */
const useDemoVariant = <T extends string>(
  options: { value: T; label: string }[],
  fallback: T,
) => {
  /** 這張卡的編號與所在的頁 */
  const meta = useContext(DemoCardMetaContext)
  /** 網址上的參數 */
  const [searchParams, setSearchParams] = useSearchParams()
  /** 全部一起看時選的版本 */
  const [localVariant, setLocalVariant] = useState<T>(fallback)

  /** 網址上的版本，不在清單裡就當沒指定 */
  const urlVariant = options.find(
    (option) => option.value === searchParams.get(MOTION_CRAFT_VARIANT_PARAM),
  )?.value
  /** 目前的版本 */
  const variant = meta?.isSingle ? (urlVariant ?? fallback) : localVariant
  /** 目前版本的名稱 */
  const variantLabel =
    options.find((option) => option.value === variant)?.label ?? ""

  /** 換版本，不在清單裡的不理 */
  const changeVariant = useMemoizedFn((value: string) => {
    const next = options.find((option) => option.value === value)?.value
    if (!next) return
    if (!meta?.isSingle) return setLocalVariant(next)
    setSearchParams({ [MOTION_CRAFT_VARIANT_PARAM]: next }, { replace: true })
  })

  return { variant, variantLabel, changeVariant }
}

export default useDemoVariant
