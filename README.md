# Bubbles Platform - MAP 動機轉行動平台

一個極具視覺衝擊力且功能完整的商用級 Web 平台，透過泡泡互動將用戶的動機轉化為實際行動。

## 技術棧

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS (Glassmorphism 玻璃擬態設計)
- **Animation**: Framer Motion
- **Icons**: Lucide React
- **State Management**: React Context / Zustand

## 核心功能

### 1. MAP (Motivation-to-Action Pipeline) 引擎

- **Signal Tracker**: 追蹤用戶對標籤的互動分值
  - 吹泡泡 (Blow) = +5 分
  - 切割 (Cut) = -10 分
  - 戳破 (Poke) = +2 分
- **Threshold Engine**: 當標籤累積分值 > 50 時，自動觸發門檻事件
- **State Machine**: 用戶狀態流轉：Curious → Interested → Action

### 2. 泡泡互動系統

- **Blow (吹泡泡)**: 長按時，泡泡內部進度條充滿，完成後觸發興趣增加動畫
- **Cut (切割)**: 橫向滑動時，泡泡分裂成兩個小圓點後消失
- **Poke (戳破)**: 點擊時，泡泡像肥皂泡一樣爆裂，並彈出全螢幕內容模態框

### 3. 里程碑追蹤

- 視覺化進度條（與泡泡顏色呼應）
- ActionList：每一項行動點點擊後有「打勾感」的觸覺反饋
- Social Proof：顯示「其他夥伴剛完成了此步驟」的即時通知

### 4. 定價頁面

- 一般會員 (199/月)：邊框使用普通霓虹效果
- 高階會員 (449/月)：邊框使用金屬光澤，標記「Creator Tool Enabled」
- 月付/年付切換
- 詳細功能對照表

## 專案結構

```
bubbles.v1/
├── app/
│   ├── feed/          # 主頁 Feed 流
│   ├── pricing/       # 定價頁面
│   ├── layout.tsx     # 根佈局
│   ├── page.tsx       # 首頁
│   └── globals.css    # 全域樣式
├── components/
│   ├── ui/
│   │   └── BubbleCard.tsx      # 核心泡泡組件
│   ├── milestone/
│   │   └── MilestoneTracker.tsx # 里程碑追蹤
│   └── map/
│       └── MAP_ThresholdModal.tsx # 門檻達成模態框
├── hooks/
│   └── useMapEngine.ts  # MAP 引擎邏輯
├── types/
│   └── index.ts        # TypeScript 類型定義
└── lib/
    └── utils.ts        # 工具函數
```

## 安裝與執行

```bash
# 安裝依賴
npm install

# 開發模式
npm run dev

# 建置
npm run build

# 生產模式
npm start
```

## 設計特色

### Glassmorphism (玻璃擬態)
- 使用 `backdrop-filter: blur()` 實現毛玻璃效果
- 半透明背景與邊框
- 內部色彩流動 (Iridescent Gradient)

### 物理直覺動畫
- 漂浮動畫 (Floating Y-axis)
- 平滑的互動反饋
- 符合物理直覺的動畫效果

### 動態背景
- 微弱的動態漸層（Moving Gradient Background）
- 模擬液體流動效果
- 滾動時背景偏移

## 開發筆記

### MAP 引擎平滑函數

使用指數移動平均 (EMA) 來平滑分數變化，確保用戶頻繁重複操作時，UI 有順滑的連鎖反應而非卡頓。

### 泡泡互動實作（商用級）

- **Blow**: 長按時泡泡逐漸變大，根據表面積動態消耗泡泡液，完整的錯誤處理和狀態管理
- **Cut**: 使用 `onPan` 監聽滑動速度，防抖處理和錯誤捕獲
- **Poke**: 使用 `AnimatePresence` 實作碎片散開效果，防重複觸發機制

### 商用級特性

- ✅ 完整的錯誤處理和邊界檢查
- ✅ 性能優化（防抖、清理邏輯、記憶體管理）
- ✅ 狀態驗證和數據完整性檢查
- ✅ 用戶友好的錯誤提示
- ✅ 響應式設計適配所有設備

## 授權

MIT License
