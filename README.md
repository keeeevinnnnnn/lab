# Kevinnnnnnnn

給其他團隊看的動效展示站，目前兩頁：

- `/#/` Motion Craft：常用互動動效配方，一張卡一個效果，可以直接按、直接看
- `/#/mystery-box` MysteryBox 動效預覽：整頁動效的可拖時間軸，參數可用滑桿調

## 線上網址

首頁：
https://keeeevinnnnnn.github.io/lab/#

盲盒：
https://keeeevinnnnnn.github.io/lab/#/mystery-box

指紋／面容快捷登錄規格書：
https://keeeevinnnnnn.github.io/lab/#/biometric-login

## Motion Craft

現在有 20 張卡，分四類：

| 分類       | 張數 | 內容                                          |
| ---------- | ---- | --------------------------------------------- |
| 互動回饋   | 8    | 按壓、hover、彈層、選中底、spring、距離與時長 |
| 動畫原理   | 3    | 預備動作、跟隨與重疊、進場默認曲線            |
| 列表與表格 | 4    | 列表進場編排、卡片列表、表格進場與換頁        |
| 狀態與流程 | 5    | 面板互換、簽到進程、任務列表、獎池九宮格等    |

路由用 hash（GitHub Pages 只照實體檔回應），每頁各自懶載入，在 `src/App.tsx` 加一行就多一頁。

Tailwind 只給 `src/pages/MysteryBox/components/Scene` 用（設計稿圖層匯出的版面），沒有載入它的全域重置；其餘一律 SCSS Modules。

站自己的外殼（頁頭、卡片外框、工具列、時間軸與參數面板）的字體、顏色、陰影全部收在 `src/styles/theme.scss`，是一組 `--ui-*` 變數，改這一檔全站生效。外殼字體是 Manrope 與昭源環方，字重 500；卡片展示區裡被展示的內容維持 Inter。

技術棧：Vite、React 18、framer-motion 11、SCSS Modules。H5 用 rem（設計稿寬 390），桌機用 px。

## 指令

```bash
pnpm install
pnpm dev      # 本機開發，埠 10087
pnpm build    # 型別檢查後打包到 dist
pnpm preview  # 預覽打包結果
```

檢查（都只檢查、不改檔）：

```bash
pnpm tsc           # 型別
pnpm lint          # eslint
pnpm stylelint     # 樣式
pnpm format:check  # prettier
```

eslint、prettier、stylelint 的設定照抄 webview-pages，拿掉了管 store 與接口的本地規則。

## 部署

推到 `main` 分支後，GitHub Actions 會自動打包並部署到 GitHub Pages。

## 目錄

- `src/pages/MotionCraft`：Motion Craft 頁本體
  - `demos.ts`：卡片清單，順序就是頁面上的編號
  - `components/XxxDemo`：一張卡一個資料夾
  - `animations.ts`：動畫編排，多張卡共用的放頁面這層，單張卡自己的放它的資料夾
  - `constants.ts`：選項與假資料
- `src/pages/MysteryBox`：MysteryBox 動效預覽
  - `components/Scene`：活動頁畫面
  - `animations.ts`：關鍵影格
  - `timeline.ts`：時間軸軌道
  - `constants.ts`：參數預設值與滑桿定義
- `src/components/MotionPreview`：整頁動效預覽的共用外殼（播放、拖時間軸、調參、三欄版面），每個預覽頁都用它
- `src/components/SpecPage`：規格書頁的共用外殼（章節導覽、規則連畫面、內容積木、複製決定），每份規格書頁都用它
- `src/components/MotionButton`：帶按壓回饋的按鈕
- `src/constant/ease.ts`：進場曲線常量
- `src/model/ui/useModal.tsx`：彈窗封裝

## 新增一張卡

1. 在 `src/pages/MotionCraft/components/` 開 `XxxDemo/`，放 `index.tsx` 與 `index.module.scss`
2. 在 `demos.ts` 加一筆
3. 跑上面四個檢查與 `pnpm build`
