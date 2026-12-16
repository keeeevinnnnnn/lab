/** 彈窗關閉時回傳給呼叫方的結果 */
declare type ModalResolve<META = any> = {
  status: "BG_CLOSE" | "CLOSE"
  meta?: META
  event?: Event
}
