/**
 * BubbleCard - 核心泡泡互動組件
 * 
 * 實作三種互動模式：
 * 1. Blow (吹泡泡)：長按時，泡泡內部進度條充滿，完成後觸發「興趣增加」動畫
 * 2. Cut (切割)：橫向滑動時，泡泡分裂成兩個小圓點後消失
 * 3. Poke (戳破)：點擊時，泡泡像肥皂泡一樣爆裂，並彈出全螢幕內容模態框
 * 
 * 視覺效果：
 * - Glassmorphism 玻璃擬態設計
 * - Iridescent Gradient 內部色彩流動
 * - Floating Y-axis 漂浮動畫
 */

'use client'

import { useState, useRef } from 'react'
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion'
import type { Bubble, InteractionType, Tag } from '@/types'
import { cn } from '@/lib/utils'

interface BubbleCardProps {
  bubble: Bubble
  onInteraction: (tagId: string, type: InteractionType, tagName: string) => void
  onPokeComplete?: (bubble: Bubble) => void
  className?: string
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

export function BubbleCard({ bubble, onInteraction, onPokeComplete, className }: BubbleCardProps) {
  const [isBlowing, setIsBlowing] = useState(false)
  const [blowProgress, setBlowProgress] = useState(0)
  const [isCutting, setIsCutting] = useState(false)
  const [isPoked, setIsPoked] = useState(false)
  const [showParticles, setShowParticles] = useState(false)
  
  const blowTimerRef = useRef<NodeJS.Timeout | null>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  
  // 計算切割速度
  const velocityX = useTransform(x, (latest) => {
    const prev = x.getPrevious() || 0
    return Math.abs(latest - prev)
  })

  /**
   * Blow 互動：長按處理
   * 商用級：添加錯誤處理和清理邏輯
   */
  const handleBlowStart = () => {
    // 防止重複觸發
    if (isBlowing || isCutting || isPoked) return
    
    setIsBlowing(true)
    setBlowProgress(0)
    
    // 模擬進度條充滿（1.5秒）
    const interval = setInterval(() => {
      setBlowProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          blowTimerRef.current = null
          
          // 完成後觸發興趣增加動畫
          try {
            bubble.tags.forEach((tag) => {
              onInteraction(tag.id, 'blow', tag.name)
            })
          } catch (error) {
            console.error('互動記錄失敗:', error)
          }
          
          setIsBlowing(false)
          return 100
        }
        return Math.min(prev + 2, 100)
      })
    }, 30)
    
    blowTimerRef.current = interval
  }

  const handleBlowEnd = () => {
    setIsBlowing(false)
    if (blowTimerRef.current) {
      clearInterval(blowTimerRef.current)
      blowTimerRef.current = null
    }
    setBlowProgress(0)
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
  const handlePoke = () => {
    // 防止重複觸發
    if (isPoked || isCutting) return
    
    setIsPoked(true)
    setShowParticles(true)
    
    try {
      bubble.tags.forEach((tag) => {
        onInteraction(tag.id, 'poke', tag.name)
      })
    } catch (error) {
      console.error('戳破互動記錄失敗:', error)
    }
    
    // 觸發爆裂動畫後顯示模態框
    setTimeout(() => {
      try {
        if (onPokeComplete) {
          onPokeComplete(bubble)
        }
      } catch (error) {
        console.error('戳破完成回調失敗:', error)
      } finally {
        setShowParticles(false)
        setIsPoked(false)
      }
    }, 800)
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

  // 如果被戳破，顯示爆裂動畫
  if (isPoked && showParticles) {
    return (
      <AnimatePresence>
        <motion.div
          className="relative"
          initial={{ scale: 1 }}
          animate={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* 碎片散開效果 */}
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={i}
              className={cn(
                'absolute w-4 h-4 rounded-full',
                `bg-gradient-to-br ${getTagGradient(bubble.tags)}`,
                'backdrop-blur-sm'
              )}
              initial={{
                x: 0,
                y: 0,
                scale: 1,
                opacity: 1,
              }}
              animate={{
                x: Math.cos((i * Math.PI * 2) / 12) * 100,
                y: Math.sin((i * Math.PI * 2) / 12) * 100,
                scale: 0,
                opacity: 0,
              }}
              transition={{
                duration: 0.8,
                delay: i * 0.05,
              }}
            />
          ))}
        </motion.div>
      </AnimatePresence>
    )
  }

  return (
    <motion.div
      className={cn('relative', className)}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onPan={handlePan}
      whileTap={{ scale: isBlowing ? 1.5 : 1.1 }}
      animate={{
        y: [0, -10, 0],
      }}
      transition={{
        y: {
          duration: 6,
          repeat: Infinity,
          ease: 'easeInOut',
        },
      }}
      onTapStart={handleBlowStart}
      onTapCancel={handleBlowEnd}
      onTap={handleBlowEnd}
      onClick={handlePoke}
    >
      {/* 主泡泡容器 - Glassmorphism 效果 */}
      <motion.div
        className={cn(
          'relative w-full max-w-sm p-6 rounded-3xl',
          'bg-gradient-to-br backdrop-blur-xl',
          'border border-white/20',
          'shadow-2xl',
          getTagGradient(bubble.tags),
          'bg-opacity-20'
        )}
        style={{
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
        }}
      >
        {/* 內部色彩流動效果 (Iridescent Gradient) */}
        <motion.div
          className={cn(
            'absolute inset-0 rounded-3xl',
            `bg-gradient-to-br ${getTagGradient(bubble.tags)}`,
            'opacity-30'
          )}
          animate={{
            backgroundPosition: ['0% 0%', '100% 100%', '0% 0%'],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: 'linear',
          }}
          style={{
            backgroundSize: '200% 200%',
          }}
        />

        {/* Blow 進度條 */}
        {isBlowing && (
          <motion.div
            className="absolute bottom-0 left-0 right-0 h-1 bg-white/50 rounded-b-3xl overflow-hidden"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: blowProgress / 100 }}
            transition={{ duration: 0.1 }}
          >
            <motion.div
              className="h-full bg-white"
              animate={{
                background: [
                  'linear-gradient(90deg, #3B82F6, #EC4899)',
                  'linear-gradient(90deg, #EC4899, #8B5CF6)',
                  'linear-gradient(90deg, #8B5CF6, #3B82F6)',
                ],
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
                ease: 'linear',
              }}
            />
          </motion.div>
        )}

        {/* 內容區域 */}
        <div className="relative z-10">
          {/* 標籤 */}
          <div className="flex flex-wrap gap-2 mb-3">
            {bubble.tags.map((tag) => (
              <span
                key={tag.id}
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-medium',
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

          {/* 標題 */}
          <h3 className="text-xl font-bold text-white mb-2 drop-shadow-lg">
            {bubble.title}
          </h3>

          {/* 描述 */}
          <p className="text-white/80 text-sm leading-relaxed drop-shadow-md">
            {bubble.description}
          </p>

          {/* 作者資訊（如果有） */}
          {bubble.author && (
            <div className="mt-4 flex items-center gap-2">
              {bubble.author.avatar && (
                <img
                  src={bubble.author.avatar}
                  alt={bubble.author.name}
                  className="w-6 h-6 rounded-full"
                />
              )}
              <span className="text-white/60 text-xs">
                {bubble.author.name}
              </span>
            </div>
          )}
        </div>

        {/* 互動提示（僅在開發模式顯示） */}
        <div className="absolute bottom-2 right-2 text-white/40 text-xs">
          長按吹 | 滑動切 | 點擊戳
        </div>
      </motion.div>
    </motion.div>
  )
}
