/**
 * Bubbles MVP - 核心類型定義
 * 定義 MAP (Motivation-to-Action Pipeline) 引擎的資料結構
 */

/**
 * 用戶互動動作類型
 * 對應到計畫書中的「偏好訊號蒐集」機制
 */
export type InteractionType = 'blow' | 'cut' | 'poke'

/**
 * 興趣訊號分數配置
 * Blow (吹泡泡) = +5 分：表示用戶對該標籤有正向興趣
 * Cut (切割) = -10 分：表示用戶想要排除此標籤
 * Poke (戳破) = +2 分：表示用戶想要深入了解（觸發詳細內容）
 */
export const INTERACTION_SCORES: Record<InteractionType, number> = {
  blow: 5,
  cut: -10,
  poke: 2,
}

/**
 * 標籤（Tag）介面
 * 代表一個興趣主題，如：#轉職、#留學、#創業等
 */
export interface Tag {
  id: string
  name: string
  color: 'blue' | 'pink' | 'purple'
  description?: string
}

/**
 * 興趣訊號記錄
 * 追蹤用戶對特定標籤的累積互動分值
 */
export interface SignalRecord {
  tagId: string
  score: number
  interactions: Array<{
    type: InteractionType
    timestamp: number
    score: number
  }>
  lastInteractionAt: number
}

/**
 * 影片資料結構
 */
export interface Video {
  id: string
  url: string
  thumbnail?: string
  duration?: number
  title: string
  description?: string
}

/**
 * 社交互動統計
 */
export interface SocialStats {
  likes: number
  comments: number
  shares: number
}

/**
 * 評論資料結構
 */
export interface Comment {
  id: string
  userId: string
  userName: string
  userAvatar?: string
  content: string
  createdAt: number
  replies?: Comment[]
  parentId?: string
}

/**
 * 泡泡資料結構
 * 每個泡泡代表一個內容卡片，包含標籤、標題、描述、影片等
 */
export interface Bubble {
  id: string
  title: string
  description: string
  tags: Tag[]
  content?: string // 詳細內容（戳破時顯示）
  imageUrl?: string
  video?: Video // 影片資料
  socialStats?: SocialStats // 社交互動統計
  comments?: Comment[] // 評論列表
  createdAt: number
  author?: {
    name: string
    avatar?: string
  }
  type?: 'video' | 'text' | 'image' // 泡泡類型
}

/**
 * 用戶狀態機
 * Curious -> Interested -> Action
 * 對應到計畫書中的用戶旅程階段
 */
export type UserState = 'curious' | 'interested' | 'action'

/**
 * 門檻事件
 * 當標籤累積分值超過 THRESHOLD (50) 時觸發
 */
export interface ThresholdEvent {
  tagId: string
  tagName: string
  score: number
  timestamp: number
  partnerCount?: number // 顯示「目前有 X 位目標一致的夥伴」
}

/**
 * 里程碑介面
 * 代表用戶的具體行動目標，如：30天雅思衝刺
 */
export interface Milestone {
  id: string
  title: string
  description: string
  targetDate?: number
  progress: number // 0-100
  actions: ActionItem[]
  tagId: string // 關聯的標籤
  groupId?: string // 對應的群組 ID
  completedAt?: number
}

/**
 * 行動項目
 * 里程碑下的具體執行步驟
 */
export interface ActionItem {
  id: string
  title: string
  description?: string
  completed: boolean
  completedAt?: number
}

/**
 * 泡泡液（Bubble Liquid）系統
 */
export interface BubbleLiquid {
  current: number // 當前泡泡液量（mL）
  max: number // 最大泡泡液量（mL）
  lastRefill?: number // 上次補充時間
}

/**
 * 群組資料結構
 */
export interface Group {
  id: string
  name: string
  description: string
  memberCount: number
  avatar?: string
  tags: Tag[]
  createdAt: number
  isJoined?: boolean
}

/**
 * 用戶資料
 */
export interface User {
  id: string
  name: string
  email?: string
  avatar?: string
  state: UserState
  signals: SignalRecord[]
  milestones: Milestone[]
  membershipType?: 'free' | 'premium'
  bubbleLiquid: BubbleLiquid
  groups?: Group[]
}

/**
 * MAP 引擎配置
 */
export interface MapEngineConfig {
  threshold: number // 預設 50
  smoothingEnabled: boolean // 是否啟用平滑函數
  smoothingFactor?: number // 平滑係數（0-1）
}

/**
 * 定價方案
 */
export interface PricingPlan {
  id: string
  name: string
  price: number
  priceYearly?: number
  description: string
  features: string[]
  highlight?: boolean
  membershipType: 'free' | 'premium'
  creatorToolsEnabled?: boolean
}
