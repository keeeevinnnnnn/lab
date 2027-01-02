/** 外殼用的線條圖示 */
export const SPEC_DECK_ICONS = {
  arrow: "M5 12h13M12.5 6.5 18 12l-5.5 5.5",
  back: "M14.5 6 8.5 12l6 6",
  close: "M6.5 6.5l11 11M17.5 6.5l-11 11",
  down: "m7 10 5 5 5-5",
  layers: "M4.5 9.2 12 5l7.5 4.2L12 13.4zM4.5 14.4l7.5 4.2 7.5-4.2",
  search: "M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0zM15.6 15.6l4 4",
  moon: "M19.2 14.2A7.6 7.6 0 0 1 9.8 4.8a7.6 7.6 0 1 0 9.4 9.4z",
  sun: "M15.9 12a3.9 3.9 0 1 1-7.8 0 3.9 3.9 0 0 1 7.8 0zM12 3.4v1.9M12 18.7v1.9M3.4 12h1.9M18.7 12h1.9M5.9 5.9l1.4 1.4M16.7 16.7l1.4 1.4M5.9 18.1l1.4-1.4M16.7 7.3l1.4-1.4",
} as const

/** 圖示的名稱 */
export type SpecDeckIconName = keyof typeof SPEC_DECK_ICONS
