/** 四點 cubic-bezier */
type CubicBezier = [number, number, number, number]

/** GSAP 命名對應的進場曲線，framer `ease` 直接吃，不另寫裸陣列 */
export const EASE: Record<
  "power2Out" | "power3Out" | "power4Out" | "expoOut" | "backOut",
  CubicBezier
> = {
  power2Out: [0.215, 0.61, 0.355, 1],
  power3Out: [0.165, 0.84, 0.44, 1],
  power4Out: [0.23, 1, 0.32, 1],
  expoOut: [0.19, 1, 0.22, 1],
  backOut: [0.175, 0.885, 0.32, 1.275],
}
