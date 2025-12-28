/**
 * 資料庫模擬層（商用級）
 * 包含初始的影片素材和泡泡資料
 * 根據商業計畫書生成真實的內容
 * 
 * 注意：在生產環境中，這些數據應從後端API獲取
 */

import type { Bubble, Video, Tag, Comment, SocialStats, Group } from '@/types'

// 模擬影片資料 - 根據商業計畫書的內容生成，擴充更多內容
const mockVideos: Video[] = [
  {
    id: 'video-1',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnail: 'https://via.placeholder.com/640x360/3B82F6/FFFFFF?text=Video+1',
    duration: 596,
    title: '咖咖一通亂殺從成績墊底 到清大材料唯一學逕博',
    description: '分享從成績墊底到清大材料學逕博的心路歷程，如何透過系統化學習方法達成目標',
  },
  {
    id: 'video-2',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    thumbnail: 'https://via.placeholder.com/640x360/EC4899/FFFFFF?text=Video+2',
    duration: 653,
    title: '科技業董事長給年輕人在台灣打拼的忠告',
    description: '科技業董事長分享在台灣打拼的經驗與建議，時間管理與職涯規劃的重要性',
  },
  {
    id: 'video-3',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnail: 'https://via.placeholder.com/640x360/8B5CF6/FFFFFF?text=Video+3',
    duration: 15,
    title: '瑞昱公司招聘要求大公開',
    description: '詳細解析瑞昱公司的招聘要求與面試技巧，幫助求職者準備充分',
  },
  {
    id: 'video-4',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    thumbnail: 'https://via.placeholder.com/640x360/3B82F6/FFFFFF?text=Video+4',
    duration: 15,
    title: 'AI怎麼用在半導體上,科技公司副總解釋',
    description: '科技公司副總分享 AI 在半導體產業的應用與未來趨勢',
  },
  {
    id: 'video-5',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    thumbnail: 'https://via.placeholder.com/640x360/EC4899/FFFFFF?text=Video+5',
    duration: 60,
    title: '書卷獎到雙二一被退學的心路歷程',
    description: '從書卷獎到被退學的反思與成長，如何重新站起來',
  },
  {
    id: 'video-6',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    thumbnail: 'https://via.placeholder.com/640x360/8B5CF6/FFFFFF?text=Video+6',
    duration: 888,
    title: '30天雅思衝刺計畫完整攻略',
    description: '系統化學習路徑，從基礎到高分，每天只需 2 小時的有效方法',
  },
  {
    id: 'video-7',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    thumbnail: 'https://via.placeholder.com/640x360/3B82F6/FFFFFF?text=Video+7',
    duration: 734,
    title: '轉職軟體工程師完整指南',
    description: '從零開始，6 個月內成為全端工程師的完整學習路徑',
  },
  {
    id: 'video-8',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4',
    thumbnail: 'https://via.placeholder.com/640x360/EC4899/FFFFFF?text=Video+8',
    duration: 217,
    title: '創業第一步：驗證你的想法',
    description: '用最小成本測試市場需求，避免浪費時間和金錢的實用方法',
  },
  {
    id: 'video-9',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnail: 'https://via.placeholder.com/640x360/8B5CF6/FFFFFF?text=Video+9',
    duration: 420,
    title: '如何準備托福考試：從零到100分',
    description: '托福考試完整準備攻略，包含聽力、閱讀、口說、寫作四大項目的技巧',
  },
  {
    id: 'video-10',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    thumbnail: 'https://via.placeholder.com/640x360/3B82F6/FFFFFF?text=Video+10',
    duration: 380,
    title: '前端工程師面試必考題解析',
    description: 'React、Vue、JavaScript 常見面試題目與最佳解答',
  },
  {
    id: 'video-11',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    thumbnail: 'https://via.placeholder.com/640x360/EC4899/FFFFFF?text=Video+11',
    duration: 520,
    title: '碩士申請全攻略：從選校到寫SOP',
    description: '海外碩士申請完整流程，包含選校策略、推薦信、個人陳述等',
  },
  {
    id: 'video-12',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    thumbnail: 'https://via.placeholder.com/640x360/8B5CF6/FFFFFF?text=Video+12',
    duration: 280,
    title: '後端工程師技能樹：從入門到進階',
    description: '後端開發必備技能，包含資料庫設計、API 設計、系統架構等',
  },
  {
    id: 'video-13',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    thumbnail: 'https://via.placeholder.com/640x360/3B82F6/FFFFFF?text=Video+13',
    duration: 450,
    title: '如何建立個人品牌：從零開始',
    description: '建立個人品牌的完整策略，包含內容創作、社群經營、專業形象塑造',
  },
  {
    id: 'video-14',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4',
    thumbnail: 'https://via.placeholder.com/640x360/EC4899/FFFFFF?text=Video+14',
    duration: 320,
    title: '資料科學家職涯規劃',
    description: '資料科學領域的職涯發展路徑，包含必備技能與學習資源',
  },
  {
    id: 'video-15',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnail: 'https://via.placeholder.com/640x360/8B5CF6/FFFFFF?text=Video+15',
    duration: 600,
    title: '產品經理PM面試技巧大公開',
    description: 'PM 面試常見問題與回答技巧，如何展現產品思維與執行力',
  },
]

// 模擬標籤 - 擴充更多標籤
const mockTags: Tag[] = [
  { id: 'tag-1', name: '留學', color: 'blue' },
  { id: 'tag-2', name: '語言', color: 'pink' },
  { id: 'tag-3', name: '轉職', color: 'purple' },
  { id: 'tag-4', name: '程式', color: 'blue' },
  { id: 'tag-5', name: '創業', color: 'pink' },
  { id: 'tag-6', name: '學術', color: 'purple' },
  { id: 'tag-7', name: '職涯', color: 'blue' },
  { id: 'tag-8', name: '科技', color: 'pink' },
  { id: 'tag-9', name: '時間管理', color: 'purple' },
  { id: 'tag-10', name: '面試技巧', color: 'blue' },
  { id: 'tag-11', name: '前端', color: 'pink' },
  { id: 'tag-12', name: '後端', color: 'purple' },
  { id: 'tag-13', name: '資料科學', color: 'blue' },
  { id: 'tag-14', name: '產品經理', color: 'pink' },
  { id: 'tag-15', name: '個人品牌', color: 'purple' },
]

// 模擬評論 - 更真實的內容
const mockComments: Comment[] = [
  {
    id: 'comment-1',
    userId: 'user-1',
    userName: 'Jasmine Tsao',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jasmine',
    content: '我都沒想到時間管理這麼重要,董事長居然能每天睡八小時還能做這麼多事...',
    createdAt: Date.now() - 3600000,
    replies: [
      {
        id: 'reply-1',
        userId: 'user-2',
        userName: 'Cute Doggie',
        userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=CuteDoggie',
        content: '真的,那你有沒有興趣一起監督彼此做時間管理...最近要期末了非常需要自律人,可以加個泡泡討論一下',
        createdAt: Date.now() - 1800000,
        parentId: 'comment-1',
      },
      {
        id: 'reply-2',
        userId: 'user-1',
        userName: 'Jasmine Tsao',
        userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jasmine',
        content: '好啊好啊!我也有在這裡認識的人想要一起!我們泡泡聊~',
        createdAt: Date.now() - 900000,
        parentId: 'comment-1',
      },
    ],
  },
  {
    id: 'comment-2',
    userId: 'user-3',
    userName: 'Bad Cat',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=BadCat',
    content: '一生受用...我現在馬上去參加課外 學術活動,嗚呼呼!!!',
    createdAt: Date.now() - 7200000,
  },
  {
    id: 'comment-3',
    userId: 'user-4',
    userName: 'Tech Learner',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=TechLearner',
    content: '應該學會面試要怎麼準備,和整個申請流程了,大感謝分享....',
    createdAt: Date.now() - 10800000,
  },
  {
    id: 'comment-4',
    userId: 'user-5',
    userName: 'Study Buddy',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=StudyBuddy',
    content: '這個方法真的有效！我已經開始執行30天計畫了，有沒有人要一起？',
    createdAt: Date.now() - 14400000,
    replies: [
      {
        id: 'reply-3',
        userId: 'user-6',
        userName: 'Motivated Student',
        userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Motivated',
        content: '我也想加入！可以分享你的進度嗎？',
        createdAt: Date.now() - 12000000,
        parentId: 'comment-4',
      },
    ],
  },
  {
    id: 'comment-5',
    userId: 'user-7',
    userName: 'Career Switcher',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=CareerSwitcher',
    content: '轉職這條路真的不容易，但看到這個分享讓我更有信心了！',
    createdAt: Date.now() - 18000000,
  },
  {
    id: 'comment-6',
    userId: 'user-8',
    userName: 'IELTS Warrior',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=IELTS',
    content: '30天計畫真的很實用！我已經從5.5進步到6.5了，繼續努力中！',
    createdAt: Date.now() - 21600000,
    replies: [
      {
        id: 'reply-4',
        userId: 'user-9',
        userName: 'Study Partner',
        userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=StudyPartner',
        content: '太厲害了！可以分享一下你的學習方法嗎？',
        createdAt: Date.now() - 19800000,
        parentId: 'comment-6',
      },
    ],
  },
  {
    id: 'comment-7',
    userId: 'user-10',
    userName: 'Tech Enthusiast',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=TechEnthusiast',
    content: '前端面試題目整理得很完整，感謝分享！',
    createdAt: Date.now() - 25200000,
  },
  {
    id: 'comment-8',
    userId: 'user-11',
    userName: 'Grad Student',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=GradStudent',
    content: 'SOP寫作技巧太有用了，我已經收到兩間學校的offer了！',
    createdAt: Date.now() - 28800000,
  },
  {
    id: 'comment-9',
    userId: 'user-12',
    userName: 'Data Analyst',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=DataAnalyst',
    content: '資料科學的職涯規劃很清晰，讓我對未來更有方向了',
    createdAt: Date.now() - 32400000,
  },
  {
    id: 'comment-10',
    userId: 'user-13',
    userName: 'PM Candidate',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=PMCandidate',
    content: 'PM面試技巧真的幫了大忙，我已經通過第一輪面試了！',
    createdAt: Date.now() - 36000000,
  },
]

// 模擬群組資料
export const mockGroups: Group[] = [
  {
    id: 'group-1',
    name: '30天雅思衝刺團',
    description: '一起準備雅思考試，互相監督學習進度',
    memberCount: 25,
    avatar: 'https://api.dicebear.com/7.x/shapes/svg?seed=IELTS',
    tags: [mockTags[0], mockTags[1]],
    createdAt: Date.now() - 86400000 * 7,
    isJoined: true,
  },
  {
    id: 'group-2',
    name: '轉職軟體工程師互助會',
    description: '分享轉職經驗，一起準備面試和專案',
    memberCount: 42,
    avatar: 'https://api.dicebear.com/7.x/shapes/svg?seed=Career',
    tags: [mockTags[2], mockTags[3]],
    createdAt: Date.now() - 86400000 * 14,
    isJoined: true,
  },
  {
    id: 'group-3',
    name: '時間管理大師',
    description: '分享時間管理技巧，一起成為高效能人士',
    memberCount: 18,
    avatar: 'https://api.dicebear.com/7.x/shapes/svg?seed=Time',
    tags: [mockTags[8]],
    createdAt: Date.now() - 86400000 * 3,
    isJoined: true,
  },
  {
    id: 'group-4',
    name: '科技業面試準備',
    description: '分享科技業面試經驗和準備技巧',
    memberCount: 35,
    avatar: 'https://api.dicebear.com/7.x/shapes/svg?seed=Tech',
    tags: [mockTags[7], mockTags[9]],
    createdAt: Date.now() - 86400000 * 10,
    isJoined: false,
  },
  {
    id: 'group-5',
    name: '前端開發學習團',
    description: '一起學習前端技術，分享專案經驗',
    memberCount: 58,
    avatar: 'https://api.dicebear.com/7.x/shapes/svg?seed=Frontend',
    tags: [mockTags[3], mockTags[10]],
    createdAt: Date.now() - 86400000 * 5,
    isJoined: true,
  },
  {
    id: 'group-6',
    name: '後端工程師交流',
    description: '後端技術討論與專案分享',
    memberCount: 42,
    avatar: 'https://api.dicebear.com/7.x/shapes/svg?seed=Backend',
    tags: [mockTags[3], mockTags[11]],
    createdAt: Date.now() - 86400000 * 8,
    isJoined: false,
  },
  {
    id: 'group-7',
    name: '碩士申請互助會',
    description: '分享申請經驗，互相幫助準備文件',
    memberCount: 67,
    avatar: 'https://api.dicebear.com/7.x/shapes/svg?seed=Grad',
    tags: [mockTags[0], mockTags[5]],
    createdAt: Date.now() - 86400000 * 12,
    isJoined: true,
  },
  {
    id: 'group-8',
    name: '資料科學學習社群',
    description: '資料科學與機器學習的學習交流',
    memberCount: 89,
    avatar: 'https://api.dicebear.com/7.x/shapes/svg?seed=DataScience',
    tags: [mockTags[7], mockTags[12]],
    createdAt: Date.now() - 86400000 * 6,
    isJoined: false,
  },
  {
    id: 'group-9',
    name: '產品經理PM社群',
    description: 'PM職涯發展與產品思維討論',
    memberCount: 52,
    avatar: 'https://api.dicebear.com/7.x/shapes/svg?seed=PM',
    tags: [mockTags[6], mockTags[13]],
    createdAt: Date.now() - 86400000 * 9,
    isJoined: true,
  },
]

// 生成模擬泡泡資料 - 根據商業計畫書的推薦機制
// 推薦機制：根據泡泡大小（用戶興趣程度）和互動數據（熱門程度）推薦
export function generateMockBubbles(): Bubble[] {
  return mockVideos.map((video, index) => {
    // 根據影片內容智能分配標籤
    const tagMapping: Record<number, number[]> = {
      0: [0, 1, 5], // 留學、語言、學術
      1: [6, 7, 8], // 職涯、科技、時間管理
      2: [7, 9], // 科技、面試技巧
      3: [7, 8], // 科技、時間管理
      4: [5], // 學術
      5: [0, 1], // 留學、語言
      6: [2, 3], // 轉職、程式
      7: [4], // 創業
      8: [0, 1], // 留學、語言
      9: [3, 10], // 程式、前端
      10: [3, 11], // 程式、後端
      11: [0, 5], // 留學、學術
      12: [3, 11], // 程式、後端
      13: [12], // 資料科學
      14: [6, 13], // 職涯、產品經理
    }
    
    const tagIndices = tagMapping[index] || [index % mockTags.length, (index + 1) % mockTags.length]
    const tags = tagIndices.map(i => mockTags[i]).slice(0, 3)

    // 根據影片熱門程度生成社交統計（符合商業計畫書的推薦機制）
    // 高互動 = 高熱門 = 大泡泡推薦
    const baseEngagement = index < 3 ? 200 : index < 8 ? 100 : 50
    const socialStats: SocialStats = {
      likes: Math.floor(Math.random() * baseEngagement) + baseEngagement,
      comments: Math.floor(Math.random() * (baseEngagement * 0.8)) + (baseEngagement * 0.3),
      shares: Math.floor(Math.random() * (baseEngagement * 0.5)) + (baseEngagement * 0.2),
    }

    // 為前幾個泡泡添加評論（高互動的泡泡有更多評論）
    const commentCount = index < 8 ? Math.min(index + 3, mockComments.length) : Math.min(2, mockComments.length)
    const comments = mockComments.slice(0, commentCount).map((comment, i) => ({
      ...comment,
      id: `comment-${index}-${i}`,
    }))

    return {
      id: `bubble-${index + 1}`,
      title: video.title,
      description: video.description || '',
      tags,
      video,
      type: 'video',
      socialStats,
      comments,
      createdAt: Date.now() - index * 3600000,
      author: {
        name: `創作者 ${index + 1}`,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=Creator${index + 1}`,
      },
    }
  })
}

// 獲取所有泡泡
export function getAllBubbles(): Bubble[] {
  return generateMockBubbles()
}

// 根據 ID 獲取泡泡
export function getBubbleById(id: string): Bubble | undefined {
  return generateMockBubbles().find((bubble) => bubble.id === id)
}

// 獲取泡泡的評論
export function getBubbleComments(bubbleId: string): Comment[] {
  const bubble = getBubbleById(bubbleId)
  return bubble?.comments || []
}

// 添加評論
export function addComment(bubbleId: string, comment: Omit<Comment, 'id' | 'createdAt'>): Comment {
  const newComment: Comment = {
    ...comment,
    id: `comment-${Date.now()}`,
    createdAt: Date.now(),
  }
  return newComment
}

// 獲取所有群組
export function getAllGroups(): Group[] {
  return mockGroups
}

// 獲取已加入的群組
export function getJoinedGroups(): Group[] {
  return mockGroups.filter((group) => group.isJoined)
}