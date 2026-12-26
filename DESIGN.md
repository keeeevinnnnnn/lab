---
version: alpha
name: Lab Shell
description: 展示站自己的外殼（頁頭、卡片、導覽、側邊欄、時間軸與參數面板）。霧白底、墨藍強調，區隔靠深淺與厚度不靠線條。被展示的 demo 與示意畫面不在此列，它們照正式產品的樣子。
colors:
  primary: "#0d1b3a"
  on-primary: "#ffffff"
  background: "#f5f6f8"
  surface: "#ffffff"
  stage: "#eceef2"
  chip: "#e9ecf1"
  outline: "#e0e3e9"
  control: "#d9dde5"
  text: "#0a1222"
  text-secondary: "#48536a"
  text-tertiary: "#8b95a8"
  link: "#2a4bb8"
  mark: "#2f6bff"
  ask: "#ffb938"
  on-ask: "#6b3d00"
typography:
  chapter-number:
    fontFamily: Manrope Variable
    fontSize: 52px
    fontWeight: 500
    lineHeight: 1
  chapter-title:
    fontFamily: Manrope Variable
    fontSize: 26px
    fontWeight: 700
    lineHeight: 1.2
  subtitle:
    fontFamily: Manrope Variable
    fontSize: 16px
    fontWeight: 700
    lineHeight: 1.4
  body:
    fontFamily: Manrope Variable
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.65
  label:
    fontFamily: Manrope Variable
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.5
  tag:
    fontFamily: Manrope Variable
    fontSize: 11px
    fontWeight: 700
    lineHeight: 1.6
    letterSpacing: 0.08em
rounded:
  stage: 12px
  card: 18px
  pill: 999px
spacing:
  panel: 20px
  card: 28px
  chapter-gap: 44px
  nav-width: 252px
components:
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.card}"
    padding: "{spacing.card}"
  panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.stage}"
    padding: "{spacing.panel}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
  button-chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
  button-chip-hover:
    backgroundColor: "{colors.chip}"
    textColor: "{colors.text}"
  tag-number:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.tag}"
    rounded: "{rounded.pill}"
  tag-ask:
    backgroundColor: "{colors.ask}"
    textColor: "{colors.on-ask}"
    typography: "{typography.tag}"
    rounded: "{rounded.pill}"
  description:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-secondary}"
    typography: "{typography.body}"
  caption:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text-tertiary}"
    typography: "{typography.tag}"
  reference-link:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.link}"
    typography: "{typography.label}"
  focus-mark:
    backgroundColor: "{colors.mark}"
    textColor: "{colors.on-primary}"
  well:
    backgroundColor: "{colors.stage}"
    textColor: "{colors.text}"
    rounded: "{rounded.stage}"
  divider:
    backgroundColor: "{colors.outline}"
    textColor: "{colors.text}"
  scrollbar:
    backgroundColor: "{colors.control}"
    textColor: "{colors.text}"
---

# Lab Shell

這份檔描述展示站「自己的外殼」長什麼樣。數值的源頭是 `src/styles/theme.scss` 的 `--ui-*` 變數，這裡只列核心的那一組；兩邊對不上時以 `theme.scss` 為準，並回頭修正這份檔。深色版的值在 `theme.scss` 檔尾，這裡不重列。

## Overview

給公司內其他團隊（PM、設計、App 開發）看的展示站。外殼的工作是讓人讀得順、找得到，把注意力留給被展示的內容。

- 安靜、精密、有厚度。像一台儀器的外殼，不像一張海報
- 主色系只有黑白灰加一個接近黑的墨藍。彩色只出現在兩種地方：被展示的產品畫面，以及有明確意思的標記（亮藍是「正在看的這一塊」，琥珀是「還沒定、要人回覆」）
- 只做桌機。筆電的矮視窗（760 高）也要成立

## Colors

- **primary 墨藍 `#0d1b3a`**：強調按鈕、選中底、編號標籤。實際用的是墨藍漸層，這裡記純色
- **background 霧白 `#f5f6f8`**：頁面底。上面疊一層很淡的深藍光暈
- **surface 白 `#ffffff`**：卡片與內容面板。白色留給「要讀的東西」
- **text 三階**：主 `#0a1222`、說明 `#48536a`、輔助 `#8b95a8`。輔助那一階對比只有 3.0，只給編號與分類標籤這類不讀也沒關係的字
- **mark 亮藍 `#2f6bff`**：圈住示意畫面上的重點、返回條的框。不拿來當一般強調色
- **ask 琥珀 `#ffb938`**：只給「待確認」「提案可能改寫」這類要人回覆的事

## Typography

- 英文與數字 Manrope，中文昭源環方（Chiron GoRound TC），默認字重 500
- 字級三階：子標題 16 粗體、一般文字 14、小字 13。外殼不寫 12 以下的字，只有標籤與時間軸刻度這類輔助數字例外
- 金額、編號、秒數一律等寬數字
- 被展示的 demo 與示意畫面維持 Inter，不跟著外殼換字體

## Layout

- 左邊導覽固定 252，中間內容吃其餘寬度；規格書有畫面的章，列表 54%、畫面 46%
- 內文一行不超過約 40 個中文字
- 一章一張外框卡，章與章間距 44；一個小節一塊白色面板
- 三欄靠左排，不置中

## Elevation & Depth

層次來自三層深淺，不靠邊線：頁面底（霧白加光暈）→ 外框卡（淺灰漸層加一圈漸層細邊）→ 白色面板（靠陰影浮起來，不畫邊線）。

毛玻璃只給固定浮在內容上的元素（固定的欄頭、返回條、播放列）。它是唯一有持續成本的細節，卡片與一般區塊不用。

## Shapes

- 卡片圓角 18，面板與凹槽 12，標籤與按鈕是膠囊
- 凹下去的區塊（時間表、手機展示區）用較深的 stage 底加內陰影

## Components

- **card / panel**：外框卡裡放白色面板。面板不畫邊線
- **button-primary**：墨藍底白字的膠囊，用在強調操作與選中狀態
- **button-chip**：白底細線的膠囊，滑過換成 chip 底
- **tag-number**：墨藍膠囊，小節編號
- **tag-ask**：琥珀膠囊，要人回覆的事
- **reference-link**：內文的參照，文字連結加箭頭，不跟按鈕長一樣
- **focus-mark**：示意畫面上圈住重點的亮藍框

## Do's and Don'ts

- 要：顏色、字體、陰影一律取 `--ui-*` 變數，缺一個就回 `theme.scss` 加
- 要：任何新樣式深淺兩版一起想、一起驗
- 要：動畫只動位置、大小與透明度，只在開頁或操作當下播
- 要：選中底用滑過去的，被選的東西從原本的樣子變成新的樣子
- 不要：用彩色當一般強調色
- 不要：整塊內容換掉的過場（縮放上浮、疊著淡入、先淡出再淡入、失焦對焦都試過，全部否決）
- 不要：一直在跑的循環動畫與背景漂移
- 不要：內容面板加進場動畫。規格書是拿來讀的
- 不要：把說明文字用輔助那一階的灰
