import { SPEC_LAYER_LABELS } from "../../constants"
import type { SpecLayer } from "../../types"
import styles from "./index.module.scss"
import clsx from "clsx"
import { memo } from "react"

type LayerTagProps = {
  /** 蓋在示意畫面上的這一層是誰跳的 */
  by: SpecLayer
}

/**
 * 標明示意畫面上那一層是 App 的彈窗、手機系統的，還是原文沒寫。
 * 用在每一頁的示意畫面，放在手機旁邊
 */
const LayerTag = memo(({ by }: LayerTagProps) => (
  <span className={clsx(styles.layerTag, styles[by])}>
    {SPEC_LAYER_LABELS[by]}
  </span>
))

LayerTag.displayName = "LayerTag"

export default LayerTag
