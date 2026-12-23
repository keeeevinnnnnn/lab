import type { BiometricLoginKind } from "../../../../types"
import { memo } from "react"

type BioIconProps = {
  /** 指紋還是面容 */
  kind: BiometricLoginKind
}

/** 指紋或面容的圖示 */
const BioIcon = memo(({ kind }: BioIconProps) => (
  <svg
    className="specScreen-bioIcon"
    viewBox="0 0 48 48"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
  >
    {kind === "face" ? (
      <>
        <path d="M6 16V10a4 4 0 0 1 4-4h6M32 6h6a4 4 0 0 1 4 4v6M42 32v6a4 4 0 0 1-4 4h-6M16 42h-6a4 4 0 0 1-4-4v-6" />
        <path d="M17 19v4M31 19v4M24 19v8h-2M17 32c2 2 4.5 3 7 3s5-1 7-3" />
      </>
    ) : (
      <>
        <path d="M10 26v-6a14 14 0 0 1 28 0v6" />
        <path d="M16 38c-1-4-1-9-1-17a9 9 0 0 1 18 0c0 6 0 11 1 15" />
        <path d="M21 42c-1-6-1-13-1-21a4 4 0 0 1 8 0c0 8 0 14 1 20" />
        <path d="M24 22v10" />
      </>
    )}
  </svg>
))

BioIcon.displayName = "BioIcon"

export default BioIcon
