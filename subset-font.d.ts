/** subset-font 沒有附型別，只宣告單檔打包用到的部分 */
declare module "subset-font" {
  /** 只留 text 裡出現的字，回傳瘦身後的字體 */
  const subsetFont: (
    font: Buffer,
    text: string,
    options?: { targetFormat?: "sfnt" | "woff" | "woff2" | "truetype" },
  ) => Promise<Buffer>
  export default subsetFont
}
