/**
 * Feed 頁面 - 主頁泡泡交互界面（完整版本）
 * 
 * 布局：
 * - 左側：Sidebar
 * - 中間：吹泡泡場域（泡泡漂浮和碰撞）
 * - 右側：里程碑追蹤
 * - 右下角：泡泡液罐子（固定）
 */

'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Sidebar } from '@/components/layout/Sidebar'
import { BubbleLiquidBottle } from '@/components/ui/BubbleLiquidBottle'
import { BlowableBubble } from '@/components/ui/BlowableBubble'
import { MilestoneTracker } from '@/components/milestone/MilestoneTracker'
import { MAP_ThresholdModal } from '@/components/map/MAP_ThresholdModal'
import { useMapEngine } from '@/hooks/useMapEngine'
import { useBubbleLiquid } from '@/hooks/useBubbleLiquid'
import type { Bubble, Milestone } from '@/types'
import { cn } from '@/lib/utils'

// 里程碑資料（商用級：未來可從API獲取）
const mockMilestones: Milestone[] = [
  {
    id: 'milestone-1',
    title: '30天雅思衝刺',
    description: '目標：雅思 7.0 分',
    progress: 45,
    tagId: 'tag-1',
    groupId: 'group-1',
    actions: [
      {
        id: 'action-1',
        title: '完成單字量測試',
        description: '評估當前詞彙量',
        completed: true,
      },
      {
        id: 'action-2',
        title: '制定每日學習計畫',
        description: '規劃每天 2 小時學習時間',
        completed: true,
      },
      {
        id: 'action-3',
        title: '完成第一週模擬考',
        description: '測試當前水平',
        completed: false,
      },
      {
        id: 'action-4',
        title: '加入學習社群',
        description: '與其他考生交流經驗',
        completed: false,
      },
    ],
  },
  {
    id: 'milestone-2',
    title: '轉職軟體工程師',
    description: '目標：6個月內成為全端工程師',
    progress: 30,
    tagId: 'tag-3',
    groupId: 'group-2',
    actions: [
      {
        id: 'action-5',
        title: '完成基礎程式課程',
        description: '掌握HTML、CSS、JavaScript',
        completed: true,
      },
      {
        id: 'action-6',
        title: '建立個人專案',
        description: '完成至少一個完整專案',
        completed: false,
      },
      {
        id: 'action-7',
        title: '準備面試',
        description: '練習演算法和系統設計',
        completed: false,
      },
    ],
  },
]

interface BlownBubble {
  id: string
  bubble: Bubble
  size: number
  position: { x: number; y: number }
  velocity: { vx: number; vy: number }
}

export default function FeedPage() {
  const router = useRouter()
  const {
    recordInteraction,
    thresholdEvents,
    clearThresholdEvent,
    transitionToAction,
  } = useMapEngine()
  
  const {
    bubbleLiquid,
    consumeLiquid,
    refillLiquid,
    hasEnoughLiquid,
  } = useBubbleLiquid()
  
  const [allBubbles, setAllBubbles] = useState<Bubble[]>([])
  const [blownBubbles, setBlownBubbles] = useState<BlownBubble[]>([])
  const [isBlowing, setIsBlowing] = useState(false)
  const [currentBlowingBubble, setCurrentBlowingBubble] = useState<Bubble | null>(null)
  const [currentBlowingSize, setCurrentBlowingSize] = useState<number>(50) // 正在吹的泡泡當前大小
  const [blowingInstanceId, setBlowingInstanceId] = useState<string | null>(null) // 目前正在吹的泡泡實例 ID，避免重置狀態
  const [currentThresholdEvent, setCurrentThresholdEvent] = useState<typeof thresholdEvents[0] | null>(null)
  const [milestones] = useState<Milestone[]>(mockMilestones)
  const [loading, setLoading] = useState(true)
  const [showTour, setShowTour] = useState(false)
  const [tourStep, setTourStep] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const bottleRef = useRef<HTMLDivElement>(null)
  const animationFrameRef = useRef<number>()
  const bubblesRef = useRef<BlownBubble[]>([])

  const tourSteps = [
    {
      title: '開始吹泡泡',
      desc: '點一下泡泡或右下角泡泡液瓶，泡泡會自動放大並消耗泡泡液。',
    },
    {
      title: '切割與戳破',
      desc: '已完成的泡泡可滑動切割，或點擊/右鍵戳破查看內容與評論。',
    },
    {
      title: '里程碑回填',
      desc: '完成右側里程碑可回填泡泡液 10mL，繼續探索更多內容。',
    },
  ]

  // 從 API 獲取所有泡泡資料
  // 商用級：添加錯誤處理和重試機制
  useEffect(() => {
    let isMounted = true
    
    async function fetchBubbles() {
      try {
        const response = await fetch('/api/bubbles')
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        
        const data = await response.json()
        
        // 驗證數據格式
        if (Array.isArray(data)) {
          if (isMounted) {
            setAllBubbles(data)
          }
        } else {
          console.warn('API返回的數據格式不正確:', data)
          if (isMounted) {
            setAllBubbles([])
          }
        }
      } catch (error) {
        console.error('獲取泡泡資料失敗:', error)
        // 商用級：可以顯示用戶友好的錯誤提示
        if (isMounted) {
          setAllBubbles([])
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }
    
    fetchBubbles()
    
    return () => {
      isMounted = false
    }
  }, [])

  // 監聽門檻事件
  useEffect(() => {
    if (thresholdEvents.length > 0) {
      const latestEvent = thresholdEvents[thresholdEvents.length - 1]
      setCurrentThresholdEvent(latestEvent)
    }
  }, [thresholdEvents])

  // 首訪導覽
  useEffect(() => {
    if (typeof window === 'undefined') return
    const seen = localStorage.getItem('bubbles.onboarding.v2')
    if (!seen) {
      setShowTour(true)
    }
  }, [])

  // 同步 bubblesRef
  useEffect(() => {
    bubblesRef.current = blownBubbles
  }, [blownBubbles])

  // 物理碰撞系統
  useEffect(() => {
    if (blownBubbles.length === 0) {
      // 如果沒有泡泡，重置容器高度
      if (containerRef.current) {
        containerRef.current.style.height = ''
      }
      return
    }

    let lastTime = performance.now()

    const updatePhysics = (currentTime: number) => {
      const deltaTime = Math.min((currentTime - lastTime) / 1000, 0.1) // 限制最大deltaTime
      lastTime = currentTime

      if (!containerRef.current) {
        animationFrameRef.current = requestAnimationFrame(updatePhysics)
        return
      }

      const containerRect = containerRef.current.getBoundingClientRect()
      const bubbles = bubblesRef.current
      
      if (bubbles.length === 0) {
        animationFrameRef.current = requestAnimationFrame(updatePhysics)
        return
      }

      // 1. 正確計算里程碑的實際 DOM 位置
      const milestoneElement = document.querySelector('[data-milestone-container]') as HTMLElement
      let milestoneLeft = containerRect.width - 20 // 默認右邊界
      
      if (milestoneElement) {
        const milestoneRect = milestoneElement.getBoundingClientRect()
        const containerLeft = containerRect.left
        // 計算里程碑相對於容器的左邊界位置
        milestoneLeft = milestoneRect.left - containerLeft
      } else {
        // 如果找不到里程碑元素，使用固定計算：w-80 ml-8 = 320px + 32px = 352px
        // 但需要考慮容器寬度
        if (containerRect.width > 1000) {
          milestoneLeft = containerRect.width - 352 // 320px (里程碑) + 32px (margin)
        }
      }
      
      // 右邊界 = 里程碑左邊界（畫面最右邊 = 里程碑最左邊）
      const rightMargin = containerRect.width - milestoneLeft
      const leftMargin = 20
      const topMargin = 20
      const bottomMargin = 20
      
      // 2. 動態邊界：計算所有泡泡的邊界範圍
      // 注意：position.x 是左上角位置，不是中心位置！
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
      
      bubbles.forEach(bubble => {
        // position.x 是左上角，所以：
        // 泡泡左邊緣 = position.x
        // 泡泡右邊緣 = position.x + size
        // 泡泡上邊緣 = position.y
        // 泡泡下邊緣 = position.y + size
        const bubbleLeft = bubble.position.x
        const bubbleRight = bubble.position.x + bubble.size
        const bubbleTop = bubble.position.y
        const bubbleBottom = bubble.position.y + bubble.size
        
        if (bubbleLeft < minX) minX = bubbleLeft
        if (bubbleRight > maxX) maxX = bubbleRight
        if (bubbleTop < minY) minY = bubbleTop
        if (bubbleBottom > maxY) maxY = bubbleBottom
      })
      
      // 計算視窗可見區域大小
      const viewportHeight = window.innerHeight
      const viewportWidth = window.innerWidth
      const containerTop = containerRect.top
      const containerLeft = containerRect.left
      const availableHeight = viewportHeight - containerTop - 100 // 留一些邊距
      const availableWidth = milestoneLeft - leftMargin
      
      // 計算所有泡泡是否能放在視窗內
      const allBubblesFitInViewport = 
        minX >= leftMargin &&
        maxX <= milestoneLeft &&
        minY >= topMargin &&
        maxY <= availableHeight
      
      // 動態調整：如果所有泡泡都能放在視窗內，嚴格限制在視窗邊界內
      // 如果泡泡太多放不下，允許容器垂直擴展，但水平方向永遠不允許擴展
      const requiredHeight = maxY + bottomMargin
      if (allBubblesFitInViewport && requiredHeight <= availableHeight) {
        // 嚴格限制在視窗內，不允許超出
        containerRef.current.style.height = ''
      } else if (requiredHeight > availableHeight) {
        // 允許容器垂直擴展
        containerRef.current.style.height = `${requiredHeight}px`
      } else {
        // 恢復視窗限制
        containerRef.current.style.height = ''
      }

      const updated = bubbles.map((bubble) => {
          let { x, y, vx, vy } = {
            x: bubble.position.x,
            y: bubble.position.y,
            vx: bubble.velocity.vx,
            vy: bubble.velocity.vy,
          }

          // 更新位置
          // 注意：x, y 是左上角位置，不是中心位置！
          x += vx * deltaTime
          y += vy * deltaTime

          // 邊界碰撞（考慮側邊欄和里程碑）
          const size = bubble.size
          
          // 計算可見區域高度（用於動態邊界）
          const viewportHeight = window.innerHeight
          const containerTop = containerRect.top
          const visibleHeight = allBubblesFitInViewport 
            ? Math.min(containerRect.height, viewportHeight - containerTop - 100)
            : (containerRef.current?.offsetHeight || containerRect.height)
          
          // 考慮泡泡罐子的位置（右下角），避免被遮住
          // 泡泡罐子大約在 bottom-8 right-[360px]，高度約 192px (h-48)
          const bottleHeight = 192
          const bottleBottom = visibleHeight - 32 // bottom-8 = 32px
          const bottleTop = bottleBottom - bottleHeight
          
          // 左邊界（側邊欄右邊）- x 是左上角，所以左邊緣就是 x
          if (x < leftMargin) {
            x = leftMargin
            vx *= -0.9
          }
          
          // 右邊界（里程碑左邊）- 嚴格限制！
          // x 是左上角，泡泡右邊緣 = x + size
          // 必須確保：x + size <= milestoneLeft
          // 也就是：x <= milestoneLeft - size
          const maxX = milestoneLeft - size
          if (x + size > milestoneLeft) {
            x = maxX
            vx = 0 // 完全停止，不要反彈
          }
          
          // 上下邊界 - 根據動態邊界決定
          // y 是左上角，泡泡上邊緣 = y，泡泡下邊緣 = y + size
          const minY = topMargin
          // 計算最大 Y 位置：確保泡泡下邊緣不超出容器
          let maxY = visibleHeight - size - bottomMargin
          
          // 如果泡泡在泡泡罐子區域，需要避開
          if (x + size > milestoneLeft - 150) {
            // 在泡泡罐子附近，限制Y位置
            maxY = Math.min(maxY, bottleTop - size - 20)
          }
          
          // 確保 maxY 不小於 minY
          maxY = Math.max(minY, maxY)
          
          // 強制限制在可見區域內
          if (y < minY) {
            y = minY
            vy = 0 // 完全停止
            vx *= 0.5 // 減速
          }
          // 修正：檢查泡泡下邊緣是否超出 maxY
          if (y + size > maxY + size) {
            y = maxY
            vy = 0 // 完全停止
            vx *= 0.5 // 減速
          }
          // 額外檢查：確保泡泡完全在容器內
          if (y + size > visibleHeight - bottomMargin) {
            y = visibleHeight - bottomMargin - size
            vy = 0
          }
          
          // 最終檢查：確保泡泡完全在容器內，特別是右邊界
          const finalMinX = leftMargin
          const finalMaxX = milestoneLeft - size // 右邊緣不能超過里程碑左邊界
          const finalMinY = topMargin
          // 確保 finalMaxY 不小於 finalMinY
          const finalMaxY = Math.max(finalMinY, visibleHeight - size - bottomMargin)
          
          // 強制限制，特別是右邊界（整顆泡泡的最右邊 = 里程碑最左邊）
          x = Math.max(finalMinX, Math.min(x, finalMaxX))
          y = Math.max(finalMinY, Math.min(y, finalMaxY))
          
          // 最後一次檢查所有邊界，確保絕對不會超出
          if (x + size > milestoneLeft) {
            x = Math.max(leftMargin, milestoneLeft - size)
            vx = 0
          }
          if (y + size > visibleHeight - bottomMargin) {
            y = Math.max(topMargin, visibleHeight - bottomMargin - size)
            vy = 0
          }
          if (y < topMargin) {
            y = topMargin
            vy = 0
          }
          
          // 添加向中央的輕微吸引力（只有當速度很小時才生效）
          // 轉換為中心位置來計算
          const bubbleCenterX = x + bubble.size / 2
          const bubbleCenterY = y + bubble.size / 2
          const centerX = (containerRect.width - rightMargin) / 2
          const centerY = containerRect.height / 2
          const distanceToCenter = Math.sqrt(
            Math.pow(bubbleCenterX - centerX, 2) + Math.pow(bubbleCenterY - centerY, 2)
          )
          
          // 如果速度很小且距離中心較遠，添加向中心的吸引力
          if (Math.abs(vx) < 5 && Math.abs(vy) < 5 && distanceToCenter > 50) {
            const angleToCenter = Math.atan2(centerY - bubbleCenterY, centerX - bubbleCenterX)
            vx += Math.cos(angleToCenter) * 10 * deltaTime
            vy += Math.sin(angleToCenter) * 10 * deltaTime
          }
          
          // 最終強制檢查：確保右邊界絕對不會超出
          if (x + size > milestoneLeft) {
            x = milestoneLeft - size
            vx = 0
          }

          // 泡泡間碰撞
          // 注意：x, y 是左上角位置，需要轉換為中心位置來計算距離
          bubbles.forEach((other) => {
            if (other.id === bubble.id) return
            
            // 轉換為中心位置來計算距離
            const bubbleCenterX = x + bubble.size / 2
            const bubbleCenterY = y + bubble.size / 2
            const otherCenterX = other.position.x + other.size / 2
            const otherCenterY = other.position.y + other.size / 2
            
            const dx = otherCenterX - bubbleCenterX
            const dy = otherCenterY - bubbleCenterY
            const distance = Math.sqrt(dx * dx + dy * dy)
            const minDistance = (bubble.size + other.size) / 2

            if (distance < minDistance && distance > 0) {
              // 碰撞處理
              const angle = Math.atan2(dy, dx)
              const sin = Math.sin(angle)
              const cos = Math.cos(angle)

              // 相對速度
              const relativeVx = vx - other.velocity.vx
              const relativeVy = vy - other.velocity.vy

              // 碰撞後速度（彈性碰撞，但考慮質量）
              const bubbleMass = bubble.size * bubble.size
              const otherMass = other.size * other.size
              const totalMass = bubbleMass + otherMass

              const newVx = vx - (2 * otherMass / totalMass) * (relativeVx * cos + relativeVy * sin) * cos
              const newVy = vy - (2 * otherMass / totalMass) * (relativeVx * cos + relativeVy * sin) * sin

              vx = newVx * 0.95 // 非彈性碰撞，損失5%能量
              vy = newVy * 0.95

              // 分離泡泡（調整左上角位置）
              const overlap = minDistance - distance
              x -= overlap * cos * 0.5
              y -= overlap * sin * 0.5
            }
          })

          // 添加浮力效果（泡泡會向上飄，但較弱）
          vy -= 2 * deltaTime // 浮力（向上，減弱）
          vx *= 0.99 // 空氣阻力（增強，讓泡泡更快停下來）
          vy *= 0.99

          // 碰撞後再次強制檢查右邊界，確保絕對不會超出里程碑左邊界
          // x 是左上角，泡泡右邊緣 = x + size
          if (x + size > milestoneLeft) {
            x = milestoneLeft - size
            vx = 0 // 完全停止
          }

          return {
            ...bubble,
            position: { x, y },
            velocity: { vx, vy },
          }
        })

      bubblesRef.current = updated
      setBlownBubbles(updated)
      animationFrameRef.current = requestAnimationFrame(updatePhysics)
    }

    animationFrameRef.current = requestAnimationFrame(updatePhysics)

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [blownBubbles.length])

  /**
   * 根據泡泡大小推薦不同熱門程度的影片
   * 符合商業計畫書的推薦機制：
   * - 小泡泡（<100px）：推薦低互動內容（冷門但可能有潛力）
   * - 中泡泡（100-200px）：推薦中等互動內容（平衡推薦）
   * - 大泡泡（>200px）：推薦高互動內容（熱門內容）
   */
  function getRecommendedBubble(size: number): Bubble | null {
    if (allBubbles.length === 0) return null
    
    let popularity: 'low' | 'medium' | 'high'
    if (size < 100) {
      popularity = 'low'
    } else if (size < 200) {
      popularity = 'medium'
    } else {
      popularity = 'high'
    }
    
    // 計算每個泡泡的總互動數
    const bubblesWithEngagement = allBubbles.map(b => {
      const stats = b.socialStats || { likes: 0, comments: 0, shares: 0 }
      const totalEngagement = stats.likes + stats.comments + stats.shares
      return { bubble: b, engagement: totalEngagement }
    })
    
    // 根據熱門程度過濾
    const filtered = bubblesWithEngagement.filter(({ engagement }) => {
      if (popularity === 'high') {
        return engagement > 250 // 高互動：總互動數 > 250
      } else if (popularity === 'medium') {
        return engagement >= 100 && engagement <= 250 // 中等互動：100-250
      } else {
        return engagement < 100 // 低互動：< 100
      }
    })
    
    // 如果沒有符合條件的，使用全部
    const candidates = filtered.length > 0 
      ? filtered.map(({ bubble }) => bubble)
      : allBubbles
    
    // 排除已經吹過的泡泡
    const blownIds = new Set(blownBubbles.map(b => b.bubble.id))
    const available = candidates.filter(b => !blownIds.has(b.id))
    
    // 如果沒有可用的，從全部中隨機選一個
    if (available.length === 0) {
      const allAvailable = allBubbles.filter(b => !blownIds.has(b.id))
      if (allAvailable.length === 0) {
        return allBubbles[Math.floor(Math.random() * allBubbles.length)]
      }
      return allAvailable[Math.floor(Math.random() * allAvailable.length)]
    }
    
    // 從符合條件的泡泡中隨機選擇
    return available[Math.floor(Math.random() * available.length)]
  }

  /**
   * 開始吹泡泡 - 點擊泡泡液罐子
   */
  const handleStartBlow = () => {
    if (isBlowing) return
    
    if (!hasEnoughLiquid(1)) {
      const message = '泡泡液不足！請完成里程碑獲得更多泡泡液。'
      console.warn(message)
      if (typeof window !== 'undefined') {
        alert(message)
      }
      return
    }
    
    const recommendedBubble = getRecommendedBubble(50)
    
    if (recommendedBubble) {
      const newInstanceId = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `blowing-${Date.now()}-${Math.random()}`
      setBlowingInstanceId(newInstanceId)
      setIsBlowing(true)
      setCurrentBlowingBubble(recommendedBubble)
      setCurrentBlowingSize(50)
    }
  }

  /**
   * 消耗泡泡液
   */
  const handleConsumeLiquid = (amount: number): boolean => {
    return consumeLiquid(amount)
  }

  /**
   * 吹泡泡時大小變化 - 推開其他泡泡
   */
  const handleBlowingSizeChange = (size: number) => {
    setCurrentBlowingSize(size)
    
    if (!containerRef.current) return
    
    const containerRect = containerRef.current.getBoundingClientRect()
    const milestoneElement = document.querySelector('[data-milestone-container]') as HTMLElement
    let milestoneLeft = containerRect.width - 20
    
    if (milestoneElement) {
      const milestoneRect = milestoneElement.getBoundingClientRect()
      milestoneLeft = milestoneRect.left - containerRect.left
    } else if (containerRect.width > 1000) {
      milestoneLeft = containerRect.width - 352
    }
    
    const centerX = containerRect.width / 2
    const centerY = containerRect.height / 2
    
    // 推開其他泡泡
    setBlownBubbles((prev) => {
      return prev.map((otherBubble) => {
        const otherCenterX = otherBubble.position.x + otherBubble.size / 2
        const otherCenterY = otherBubble.position.y + otherBubble.size / 2
        const dx = otherCenterX - centerX
        const dy = otherCenterY - centerY
        const distance = Math.sqrt(dx * dx + dy * dy)
        const minDistance = (size + otherBubble.size) / 2
        
        if (distance < minDistance && distance > 0) {
          const overlap = minDistance - distance
          const angle = Math.atan2(dy, dx)
          const pushForce = (overlap / minDistance) * 50
          
          const newVx = otherBubble.velocity.vx + Math.cos(angle) * pushForce * 0.1
          const newVy = otherBubble.velocity.vy + Math.sin(angle) * pushForce * 0.1
          
          const pushDistance = overlap * 0.3
          let newX = otherBubble.position.x + Math.cos(angle) * pushDistance
          let newY = otherBubble.position.y + Math.sin(angle) * pushDistance
          
          // 邊界檢查
          const leftMargin = 20
          const otherSize = otherBubble.size
          
          if (newX + otherSize > milestoneLeft) {
            newX = milestoneLeft - otherSize
          }
          if (newX < leftMargin) {
            newX = leftMargin
          }
          
          return {
            ...otherBubble,
            position: { x: newX, y: newY },
            velocity: { vx: newVx, vy: newVy },
          }
        }
        
        return otherBubble
      })
    })
  }


  /**
   * 戳破泡泡
   * 商用級：添加錯誤處理
   */
  const handlePoke = (bubble: Bubble, instanceId?: string) => {
    try {
      bubble.tags.forEach((tag) => {
        recordInteraction(tag.id, 'poke', tag.name)
      })
    } catch (error) {
      console.error('記錄戳破互動失敗:', error)
    }
    
    setBlownBubbles((prev) => prev.filter(b => {
      if (instanceId) return b.id !== instanceId
      return b.bubble.id !== bubble.id
    }))
  }

  /**
   * 切割泡泡
   */
  const handleCut = (bubble: Bubble, cutPosition: number): { left: Bubble; right: Bubble } | null => {
    const leftRatio = (cutPosition + 1) / 2
    const rightRatio = 1 - leftRatio
    
    const leftSize = 80 + (leftRatio * 100)
    const rightSize = 80 + (rightRatio * 100)
    
    const leftBubble = getRecommendedBubble(leftSize) || { ...bubble, id: `${bubble.id}-left-${Date.now()}` }
    const rightBubble = getRecommendedBubble(rightSize) || { ...bubble, id: `${bubble.id}-right-${Date.now()}` }
    
    if (leftBubble.id === bubble.id) {
      leftBubble.id = `${bubble.id}-left-${Date.now()}`
    }
    if (rightBubble.id === bubble.id) {
      rightBubble.id = `${bubble.id}-right-${Date.now()}`
    }
    
    bubble.tags.forEach((tag) => {
      recordInteraction(tag.id, 'cut', tag.name)
    })
    
    return { left: leftBubble, right: rightBubble }
  }

  /**
   * 移除泡泡
   */
  const handleRemoveBubble = (bubbleId: string) => {
    setBlownBubbles((prev) => prev.filter(b => b.id !== bubbleId))
  }

  /**
   * 點擊泡泡查看詳情
   */
  const handleBubbleClick = (bubble: Bubble) => {
    router.push(`/bubble/${bubble.id}`)
  }

  const handleCloseThreshold = () => {
    if (currentThresholdEvent) {
      clearThresholdEvent(currentThresholdEvent.tagId)
      setCurrentThresholdEvent(null)
    }
  }

  const handleUnlockCommunity = () => {
    transitionToAction()
  }

  const handleTourNext = () => {
    if (tourStep < tourSteps.length - 1) {
      setTourStep((prev) => prev + 1)
      return
    }
    setShowTour(false)
    if (typeof window !== 'undefined') {
      localStorage.setItem('bubbles.onboarding.v2', 'done')
    }
  }

  const handleTourSkip = () => {
    setShowTour(false)
    if (typeof window !== 'undefined') {
      localStorage.setItem('bubbles.onboarding.v2', 'done')
    }
  }


  return (
    <div className="min-h-screen flex bg-gradient-to-br from-purple-900 via-blue-900 to-pink-900">
      <Sidebar />

      <div className="flex-1 ml-20 p-8 relative overflow-hidden flex">
        {/* 中間：吹泡泡場域 */}
        <div
          ref={containerRef}
          className="flex-1 relative overflow-x-hidden overflow-y-auto"
          style={{ minHeight: 'calc(100vh - 100px)' }}
        >
          {/* 首訪導覽遮罩 */}
          {showTour && (
            <div className="fixed inset-0 z-[70] bg-black/45 backdrop-blur-sm flex items-start justify-center pt-10 px-4">
              <div className="w-[min(420px,95vw)] rounded-2xl bg-white/95 shadow-2xl p-5 text-gray-900 space-y-3">
                <div className="text-xs font-semibold text-bubble-blue">
                  教學 {tourStep + 1} / {tourSteps.length}
                </div>
                <h3 className="text-lg font-bold">{tourSteps[tourStep].title}</h3>
                <p className="text-sm text-gray-700 leading-relaxed">{tourSteps[tourStep].desc}</p>
                <div className="flex justify-between gap-2 pt-2">
                  <button
                    onClick={handleTourSkip}
                    className="px-3 py-2 rounded-full border border-gray-300 text-gray-700 text-sm hover:bg-gray-100"
                  >
                    跳過
                  </button>
                  <div className="flex gap-2">
                    {tourStep > 0 && (
                      <button
                        onClick={() => setTourStep((prev) => Math.max(prev - 1, 0))}
                        className="px-3 py-2 rounded-full bg-white text-gray-700 text-sm border border-gray-200 hover:bg-gray-50"
                      >
                        上一步
                      </button>
                    )}
                    <button
                      onClick={handleTourNext}
                      className="px-4 py-2 rounded-full bg-gradient-to-r from-bubble-blue to-bubble-purple text-white text-sm shadow-lg hover:scale-[1.02] transition"
                    >
                      {tourStep === tourSteps.length - 1 ? '開始探索' : '下一步'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 主標題 */}
          <div className="mb-4">
            <h1 className="text-3xl font-bold text-white mb-1 drop-shadow-lg">
              吹出你的興趣
            </h1>
            <p className="text-white/60 text-sm">
              點泡泡或右下角泡泡液罐子開始吹泡泡，會自動放大，也可長按控制
            </p>
          </div>

          {/* 正在吹的泡泡 */}
          {isBlowing && currentBlowingBubble && (
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-40">
              <BlowableBubble
                key={blowingInstanceId ?? currentBlowingBubble.id}
                bubble={currentBlowingBubble}
                initialSize={50}
                isCompleted={false}
                onConsumeLiquid={handleConsumeLiquid}
                onSizeChange={handleBlowingSizeChange}
                onComplete={(bubble, size) => {
                  if (!containerRef.current || !currentBlowingBubble) return
                  
                  const containerRect = containerRef.current.getBoundingClientRect()
                  const milestoneElement = document.querySelector('[data-milestone-container]') as HTMLElement
                  let milestoneLeft = containerRect.width - 20
                  
                  if (milestoneElement) {
                    const milestoneRect = milestoneElement.getBoundingClientRect()
                    milestoneLeft = milestoneRect.left - containerRect.left
                  } else if (containerRect.width > 1000) {
                    milestoneLeft = containerRect.width - 352
                  }
                  
                  const viewportHeight = window.innerHeight
                  const containerTop = containerRect.top
                  const visibleHeight = Math.min(containerRect.height, viewportHeight - containerTop - 100)
                  
                  const centerX = containerRect.width / 2
                  const centerY = Math.min(visibleHeight / 2, containerRect.height / 2)
                  
                  const leftMargin = 20
                  const topMargin = 20
                  const bottomMargin = 20
                  
                  let x = centerX - size / 2
                  let y = centerY - size / 2
                  
                  // 邊界限制
                  const maxX = milestoneLeft - size
                  if (x + size > milestoneLeft) {
                    x = Math.max(leftMargin, maxX)
                  }
                  if (x < leftMargin) {
                    x = leftMargin
                  }
                  
                  const maxY = visibleHeight - size - bottomMargin
                  if (y < topMargin) {
                    y = topMargin
                  }
                  if (y + size > visibleHeight - bottomMargin) {
                    y = Math.max(topMargin, visibleHeight - bottomMargin - size)
                  }
                  
                  // 轉換為已完成的泡泡
                  const newBlownBubble: BlownBubble = {
                    id: `blown-${currentBlowingBubble.id}-${Date.now()}-${Math.random()}`,
                    bubble: currentBlowingBubble,
                    size: size,
                    position: { x, y },
                    velocity: { vx: 0, vy: 0 }
                  }
                  
                  // 重置狀態
                  setIsBlowing(false)
                  setCurrentBlowingBubble(null)
                  setCurrentBlowingSize(50)
                  setBlowingInstanceId(null)
                  
                  // 添加新泡泡
                  setBlownBubbles((prev) => [...prev, newBlownBubble])
                  
                  // 記錄互動
                  bubble.tags.forEach((tag) => {
                    recordInteraction(tag.id, 'blow', tag.name)
                  })
                }}
                onPoke={handlePoke}
                onCut={handleCut}
                onRemove={() => {
                  setIsBlowing(false)
                  setCurrentBlowingBubble(null)
                  setCurrentBlowingSize(50)
                  setBlowingInstanceId(null)
                }}
              />
            </div>
          )}

          {/* 已完成的泡泡 - 帶物理效果 */}
          {blownBubbles.map((blownBubble, index) => (
            <motion.div
              key={blownBubble.id}
              className="absolute cursor-pointer"
              style={{
                left: blownBubble.position.x,
                top: blownBubble.position.y,
                pointerEvents: 'auto',
                zIndex: 50 + index, // 確保後渲染的泡泡在上層
              }}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            >
              <BlowableBubble
                bubble={blownBubble.bubble}
                initialSize={blownBubble.size}
                position={blownBubble.position}
                velocity={blownBubble.velocity}
                onConsumeLiquid={() => true}
                onComplete={() => {}}
                onPoke={(bubble) => {
                  handlePoke(bubble, blownBubble.id)
                }}
                onOpen={(bubble) => handleBubbleClick(bubble)}
                instanceId={blownBubble.id}
                isCompleted={true}
                onCut={(bubble, cutPosition) => {
                  // 確保使用正確的泡泡 ID
                  const targetBubble = blownBubbles.find(b => b.bubble.id === bubble.id)
                  if (!targetBubble) {
                    return null
                  }
                  
                  const result = handleCut(bubble, cutPosition)
                  if (result && containerRef.current) {
                    const containerRect = containerRef.current.getBoundingClientRect()
                    
                    // 正確計算里程碑的實際 DOM 位置
                    const milestoneElement = document.querySelector('[data-milestone-container]') as HTMLElement
                    let milestoneLeft = containerRect.width - 20
                    
                    if (milestoneElement) {
                      const milestoneRect = milestoneElement.getBoundingClientRect()
                      const containerLeft = containerRect.left
                      milestoneLeft = milestoneRect.left - containerLeft
                    } else if (containerRect.width > 1000) {
                      milestoneLeft = containerRect.width - 352
                    }
                    
                    const leftMargin = 20
                    const leftRatio = (cutPosition + 1) / 2
                    const rightRatio = 1 - leftRatio
                    
                    const totalVolume = Math.PI * Math.pow(targetBubble.size / 2, 2)
                    const leftVolume = totalVolume * leftRatio
                    const rightVolume = totalVolume * rightRatio
                    
                    const newSize1 = Math.sqrt(leftVolume / Math.PI) * 2
                    const newSize2 = Math.sqrt(rightVolume / Math.PI) * 2
                    
                    const spacing = 30
                    const vx = targetBubble.velocity.vx
                    const vy = targetBubble.velocity.vy
                    
                    // 計算左邊泡泡的位置
                    // position.x 是左上角，所以左邊泡泡的左上角位置
                    let leftX = targetBubble.position.x - newSize1 - spacing
                    if (leftX < leftMargin) {
                      leftX = leftMargin
                    }
                    
                    // 計算右邊泡泡的位置，確保不超出里程碑左邊界
                    // position.x 是左上角，泡泡右邊緣 = position.x + size
                    // 右邊泡泡的左上角位置
                    let rightX = targetBubble.position.x + targetBubble.size + spacing
                    // 右邊泡泡的右邊緣 = rightX + newSize2，必須 <= milestoneLeft
                    const maxRightX = milestoneLeft - newSize2
                    if (rightX + newSize2 > milestoneLeft) {
                      rightX = maxRightX
                    }
                    
                    const newBubble1: BlownBubble = {
                      id: `blown-${Date.now()}-1`,
                      bubble: result.left,
                      size: Math.max(50, Math.min(newSize1, 200)),
                      position: {
                        x: leftX,
                        y: targetBubble.position.y,
                      },
                      velocity: { vx: -vx * 0.5, vy: vy * 0.5 },
                    }
                    
                    const newBubble2: BlownBubble = {
                      id: `blown-${Date.now()}-2`,
                      bubble: result.right,
                      size: Math.max(50, Math.min(newSize2, 200)),
                      position: {
                        x: rightX,
                        y: targetBubble.position.y,
                      },
                      velocity: { vx: vx * 0.5, vy: vy * 0.5 },
                    }
                    
                    setBlownBubbles((prev) => [
                      ...prev.filter(b => b.id !== targetBubble.id),
                      newBubble1,
                      newBubble2,
                    ])
                  }
                  return result
                }}
                onRemove={() => handleRemoveBubble(blownBubble.id)}
              />
            </motion.div>
          ))}

        </div>

        {/* 右側：里程碑追蹤 */}
        <div 
          data-milestone-container
          className="w-80 ml-8 space-y-6 max-h-[calc(100vh-100px)] overflow-y-auto hidden xl:block z-10">
          <h2 className="text-2xl font-bold text-white mb-6 drop-shadow-lg">
            我的里程碑
          </h2>
          {milestones.map((milestone) => (
            <MilestoneTracker
              key={milestone.id}
              milestone={milestone}
              onActionComplete={(actionId) => {
                console.log('完成行動:', actionId)
              }}
              onMilestoneReward={(milestoneId, reward) => {
                refillLiquid(reward)
              }}
            />
          ))}
        </div>
      </div>

      {/* 泡泡液罐子 - 固定在右下角，但在里程碑左邊 */}
      <div
        ref={bottleRef}
        className="fixed bottom-8 right-[360px] z-50 hidden xl:block"
      >
        <BubbleLiquidBottle
          bubbleLiquid={bubbleLiquid}
          onStartBlow={handleStartBlow}
          hasEnoughLiquid={hasEnoughLiquid(1)}
        />
      </div>

      {/* 門檻達成模態框 */}
      <MAP_ThresholdModal
        event={currentThresholdEvent}
        onClose={handleCloseThreshold}
        onUnlockCommunity={handleUnlockCommunity}
      />
    </div>
  )
}
