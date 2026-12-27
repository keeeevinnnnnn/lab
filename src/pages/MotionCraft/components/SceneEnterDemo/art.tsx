import { memo } from "react"

/** 載入畫面的吉祥物：兩隻耳朵 → 臉 → 眼睛 → 眼皮 */
export const MascotArt = memo(() => (
  <svg viewBox="0 0 100 100" className="sceneArt">
    <g className="sceneArt-ear sceneArt-ear--left">
      <ellipse
        cx="35"
        cy="26"
        rx="10"
        ry="24"
        fill="#fff"
        stroke="#c3cad8"
        strokeWidth="2"
      />
      <ellipse cx="35" cy="27" rx="4.5" ry="15" fill="#ffd3dc" />
    </g>
    <g className="sceneArt-ear sceneArt-ear--right">
      <ellipse
        cx="65"
        cy="26"
        rx="10"
        ry="24"
        fill="#fff"
        stroke="#c3cad8"
        strokeWidth="2"
      />
      <ellipse cx="65" cy="27" rx="4.5" ry="15" fill="#ffd3dc" />
    </g>
    <circle
      cx="50"
      cy="66"
      r="31"
      fill="#fff"
      stroke="#c3cad8"
      strokeWidth="2"
    />
    <circle cx="30" cy="73" r="5" fill="#ffd3dc" />
    <circle cx="70" cy="73" r="5" fill="#ffd3dc" />
    <circle cx="39" cy="64" r="3.6" fill="#34425c" />
    <circle cx="61" cy="64" r="3.6" fill="#34425c" />
    <path
      d="M44 74 Q50 79 56 74"
      fill="none"
      stroke="#34425c"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <g className="sceneArt-eyelid">
      <circle cx="61" cy="64" r="5.4" fill="#fff" />
      <path
        d="M56.6 64.5 Q61 67.5 65.4 64.5"
        fill="none"
        stroke="#34425c"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </g>
  </svg>
))
