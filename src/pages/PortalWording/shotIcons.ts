/** 示意畫面用的線條圖示，自己畫的簡單版，不是後台的素材 */
// prettier-ignore
export const PORTAL_ICONS = {
  down: "M6 9l6 6 6-6",
  close: "M5 5l14 14M19 5L5 19",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c1.2-3.6 4.2-5 8-5s6.8 1.4 8 5",
  users: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 19c1-3.2 3.4-4.4 6.5-4.4s5.5 1.2 6.5 4.4M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.8c1.8.6 3 1.9 3.5 4.2",
  lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  shield: "M12 3l7 3v5c0 4.6-2.9 8-7 10-4.1-2-7-5.4-7-10V6zM9 12l2.2 2.2L15.5 10",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 7.8v.1",
  pen: "M4 20l1-4L16 5l3 3L8 19zM14 7l3 3",
  coin: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 16.5v-9H13a2.7 2.7 0 0 1 0 5.4H9.5M8 10.2h8",
  home: "M4 11l8-7 8 7v9h-5v-5H9v5H4z",
  code: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h3v3h-3zM20 17v3h-3",
  chart: "M4 20h16M7 17v-6M12 17V6M17 17v-9",
  book: "M5 4h14v16H5zM9 8h6M9 12h6M9 16h3",
  swap: "M4 8h14l-3-3M20 16H6l3 3",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z",
  exit: "M10 4H4v16h6M9 12h11M16 8l4 4-4 4",
} as const

/** 圖示的名稱 */
export type PortalIconName = keyof typeof PORTAL_ICONS
