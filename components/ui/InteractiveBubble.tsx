/**
 * InteractiveBubble - 主頁互動泡泡組件
 * 
 * 功能：
 * 1. Blow (吹泡泡)：長按時泡泡慢慢變大，定住後顯示預覽影片
 * 2. Cut (切割)：橫向滑動時泡泡分裂消失
 * 3. Poke (戳破)：點擊時顯示詳情並可收藏
 * 
 * 視覺效果：
 * - 泡泡慢慢變大動畫
 * - 定住後顯示影片預覽
 * - Glassmorphism 玻璃擬態設計
 */

'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion'
import { Heart, Bookmark } from 'lucide-react'
import type { Bubble, InteractionType, Tag } from '@/types'
import { cn } from '@/lib/utils'

interface InteractiveBubbleProps {
  bubble: Bubble
  onInteraction: (tagId: string, type: InteractionType, tagName: string) => void
  onSave?: (bubble: Bubble) => void
  onPoke?: (bubble: Bubble) => void
  className?: string
  initialSize?: number
}

/**
 * 根據標籤顏色取得漸層色
 */
function getTagGradient(tags: Tag[]): string {
  if (tags.length === 0) return 'from-bubble-blue to-bubble-purple'
  
  const colors = tags.map(tag => {
    switch (tag.color) {
      case 'blue': return 'from-bubble-blue'
      case 'pink': return 'from-bubble-pink'
      case 'purple': return 'from-bubble-purple'
      default: return 'from-bubble-blue'
    }
  })
  
  return `${colors[0]} to-${tags[0]?.color === 'blue' ? 'bubble-purple' : tags[0]?.color === 'pink' ? 'bubble-purple' : 'bubble-pink'}`
}

export function InteractiveBubble({ 
  bubble, 
  onInteraction, 
  onSave,
  onPoke,
  className,
  initialSize = 120
}: InteractiveBubbleProps) {
  const [isBlowing, setIsBlowing] = useState(false)
  const [blowProgress, setBlowProgress] = useState(0)
  const [isStable, setIsStable] = useState(false) // 泡泡是否已定住
  const [isCutting, setIsCutting] = useState(false)
  const [isPoked, setIsPoked] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [currentSize, setCurrentSize] = useState(initialSize)
  
  const blowTimerRef = useRef<NodeJS.Timeout | null>(null)
  const stableTimerRef = useRef<NodeJS.Timeout | null>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  
  // 計算切割速度
  const velocityX = useTransform(x, (latest) => {
    const prev = x.getPrevious() || 0
    return Math.abs(latest - prev)
  })

  /**
   * Blow 互動：長按處理 - 泡泡慢慢變大
   * 商用級：添加錯誤處理和清理邏輯
   */
  const handleBlowStart = () => {
    // 防止重複觸發
    if (isBlowing || isCutting || isPoked) return
    
    setIsBlowing(true)
    setBlowProgress(0)
    setIsStable(false)
    
    // 模擬進度條充滿（2秒），同時泡泡慢慢變大
    const startTime = Date.now()
    const duration = 2000
    const maxSize = 300 // 最大尺寸
    
    const updateProgress = () => {
      if (!isBlowing) return // 如果已經停止，不再更新
      
      const elapsed = Date.now() - startTime
      const progress = Math.min((elapsed / duration) * 100, 100)
      setBlowProgress(progress)
      
      // 泡泡大小隨進度增加
      const newSize = initialSize + (maxSize - initialSize) * (progress / 100)
      setCurrentSize(newSize)
      
      if (progress < 100) {
        blowTimerRef.current = setTimeout(updateProgress, 16)
      } else {
        // 完成後定住，顯示預覽影片
        setIsStable(true)
        
        try {
          bubble.tags.forEach((tag) => {
            onInteraction(tag.id, 'blow', tag.name)
          })
        } catch (error) {
          console.error('吹泡泡互動記錄失敗:', error)
        }
        
        // 定住後5秒自動恢復
        stableTimerRef.current = setTimeout(() => {
          handleBlowEnd()
        }, 5000)
      }
    }
    
    updateProgress()
  }

  const handleBlowEnd = () => {
    setIsBlowing(false)
    setIsStable(false)
    
    if (blowTimerRef.current) {
      clearTimeout(blowTimerRef.current)
      blowTimerRef.current = null
    }
    if (stableTimerRef.current) {
      clearTimeout(stableTimerRef.current)
      stableTimerRef.current = null
    }
    
    setBlowProgress(0)
    setCurrentSize(initialSize)
  }

  /**
   * Cut 互動：橫向滑動處理
   * 商用級：添加防抖和錯誤處理
   */
  const handlePan = (event: any, info: any) => {
    if (!info || !info.point || !info.velocity) return
    
    try {
      x.set(info.point.x)
      y.set(info.point.y)
      
      // 當橫向滑動速度超過閾值（500px/s）時觸發切割
      if (Math.abs(info.velocity.x) > 500 && !isCutting) {
        setIsCutting(true)
        
        try {
          bubble.tags.forEach((tag) => {
            onInteraction(tag.id, 'cut', tag.name)
          })
        } catch (error) {
          console.error('切割互動記錄失敗:', error)
        }
        
        // 延遲後移除泡泡（讓分裂動畫完成）
        setTimeout(() => {
          setIsCutting(false)
        }, 600)
      }
    } catch (error) {
      console.error('切割處理錯誤:', error)
    }
  }

  /**
   * Poke 互動：點擊處理
   * 商用級：添加防重複觸發和錯誤處理
   */
  const handlePoke = (e: React.MouseEvent) => {
    e.stopPropagation()
    
    // 只有在穩定狀態且未戳破時才能戳破
    if (!isStable || isPoked || isCutting) return
    
    setIsPoked(true)
    
    try {
      bubble.tags.forEach((tag) => {
        onInteraction(tag.id, 'poke', tag.name)
      })
      
      if (onPoke) {
        onPoke(bubble)
      }
    } catch (error) {
      console.error('戳破互動記錄失敗:', error)
      setIsPoked(false) // 恢復狀態
    }
  }

  /**
   * 收藏處理
   */
  const handleSave = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsSaved(true)
    if (onSave) {
      onSave(bubble)
    }
  }

  // 如果正在切割，顯示分裂動畫
  if (isCutting) {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ scale: 1, opacity: 1 }}
          animate={{ scale: 0, opacity: 0 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="relative"
        >
          {/* 分裂成兩個小圓點 */}
          <motion.div
            initial={{ x: 0, y: 0, scale: 1 }}
            animate={{ x: -50, y: -20, scale: 0.3, opacity: 0 }}
            transition={{ duration: 0.6 }}
            className={cn(
              'absolute w-16 h-16 rounded-full',
              `bg-gradient-to-br ${getTagGradient(bubble.tags)}`,
              'backdrop-blur-md'
            )}
          />
          <motion.div
            initial={{ x: 0, y: 0, scale: 1 }}
            animate={{ x: 50, y: 20, scale: 0.3, opacity: 0 }}
            transition={{ duration: 0.6 }}
            className={cn(
              'absolute w-16 h-16 rounded-full',
              `bg-gradient-to-br ${getTagGradient(bubble.tags)}`,
              'backdrop-blur-md'
            )}
          />
        </motion.div>
      </AnimatePresence>
    )
  }

  return (
    <motion.div
      className={cn('relative flex items-center justify-center', className)}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onPan={handlePan}
      animate={{
        y: isStable ? 0 : [0, -15, 0],
        scale: isStable ? 1 : 1,
      }}
      transition={{
        y: {
          duration: 6,
          repeat: isStable ? 0 : Infinity,
          ease: 'easeInOut',
        },
      }}
      onMouseDown={!isStable ? handleBlowStart : undefined}
      onMouseUp={!isStable ? handleBlowEnd : undefined}
      onMouseLeave={!isStable ? handleBlowEnd : undefined}
      onClick={isStable ? handlePoke : undefined}
    >
      {/* 主泡泡容器 */}
      <motion.div
        className={cn(
          'relative rounded-full overflow-hidden',
          'backdrop-blur-xl border-2 border-white/30',
          'shadow-2xl',
          'flex items-center justify-center'
        )}
        style={{
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          background: `radial-gradient(circle at 30% 30%, rgba(59, 130, 246, 0.3), rgba(139, 92, 246, 0.2), rgba(236, 72, 153, 0.1))`,
        }}
        animate={{
          width: currentSize,
          height: currentSize,
          scale: isStable ? 1 : [1, 1.05, 1],
        }}
        transition={{
          width: { duration: 0.1, ease: 'linear' },
          height: { duration: 0.1, ease: 'linear' },
          scale: {
            duration: 2,
            repeat: isStable ? 0 : Infinity,
            ease: 'easeInOut',
          },
        }}
      >
        {/* 虹彩漸層效果 */}
        <motion.div
          className="absolute inset-0 rounded-full opacity-40"
          style={{
            background: `linear-gradient(135deg, 
              rgba(59, 130, 246, 0.4) 0%, 
              rgba(236, 72, 153, 0.3) 25%, 
              rgba(139, 92, 246, 0.4) 50%, 
              rgba(59, 130, 246, 0.3) 75%, 
              rgba(236, 72, 153, 0.4) 100%)`,
            backgroundSize: '200% 200%',
          }}
          animate={{
            backgroundPosition: ['0% 0%', '100% 100%', '0% 0%'],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: 'linear',
          }}
        />

        {/* 內容區域 */}
        <AnimatePresence mode="wait">
          {isStable && bubble.video ? (
            // 定住後顯示影片預覽
            <motion.div
              key="video"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute inset-0 w-full h-full"
            >
              <video
                src={bubble.video.url}
                poster={bubble.video.thumbnail}
                className="w-full h-full object-cover rounded-full"
                autoPlay
                loop
                muted
                playsInline
              />
              {/* 標題覆蓋層 */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3 rounded-b-full">
                <p className="text-white text-xs font-medium line-clamp-2 text-center">
                  {bubble.title}
                </p>
              </div>
            </motion.div>
          ) : (
            // 初始狀態：顯示標籤和標題
            <motion.div
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center"
            >
              <div className="flex flex-wrap gap-1 mb-2 justify-center">
                {bubble.tags.slice(0, 2).map((tag) => (
                  <span
                    key={tag.id}
                    className={cn(
                      'px-2 py-0.5 rounded-full text-[10px] font-medium',
                      'backdrop-blur-sm border border-white/30',
                      tag.color === 'blue' && 'bg-bubble-blue/20 text-blue-100',
                      tag.color === 'pink' && 'bg-bubble-pink/20 text-pink-100',
                      tag.color === 'purple' && 'bg-bubble-purple/20 text-purple-100'
                    )}
                  >
                    #{tag.name}
                  </span>
                ))}
              </div>
              <p className="text-white text-xs font-semibold line-clamp-2 drop-shadow-lg">
                {bubble.title}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Blow 進度指示器 */}
        {isBlowing && !isStable && (
          <motion.div
            className="absolute inset-0 rounded-full border-4 border-white/50"
            style={{
              borderImage: `conic-gradient(from 0deg, transparent, rgba(255,255,255,0.8), transparent) 1`,
            }}
            animate={{
              rotate: 360,
            }}
            transition={{
              rotate: {
                duration: 1,
                repeat: Infinity,
                ease: 'linear',
              },
            }}
          />
        )}
      </motion.div>

      {/* 互動按鈕（定住後顯示） */}
      {isStable && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute -bottom-12 left-1/2 transform -translate-x-1/2 flex gap-3 z-10"
        >
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handlePoke}
            className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md border-2 border-white/30 flex items-center justify-center hover:bg-white/30 transition-colors"
          >
            <Heart className="w-5 h-5 text-white" />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleSave}
            className={cn(
              'w-10 h-10 rounded-full backdrop-blur-md border-2 flex items-center justify-center transition-colors',
              isSaved
                ? 'bg-bubble-blue/50 border-bubble-blue'
                : 'bg-white/20 border-white/30 hover:bg-white/30'
            )}
          >
            <Bookmark className={cn('w-5 h-5', isSaved ? 'text-bubble-blue fill-bubble-blue' : 'text-white')} />
          </motion.button>
        </motion.div>
      )}

      {/* 互動提示 */}
      {!isStable && (
        <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 text-white/40 text-[10px] whitespace-nowrap">
          長按吹大 | 滑動切 | 點擊戳
        </div>
      )}
    </motion.div>
  )
}

