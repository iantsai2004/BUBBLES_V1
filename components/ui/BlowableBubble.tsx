/**
 * BlowableBubble - 可吹的泡泡組件（完全重寫）
 * 
 * 功能：
 * 1. 長按時泡泡變大，根據大小消耗泡泡液
 * 2. 戳破：右鍵點擊
 * 3. 切割：長按後劃過泡泡，按比例分割成兩個
 * 4. 完成後顯示影片
 */

'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence, useMotionValue } from 'framer-motion'
import type { Bubble, Tag } from '@/types'
import { cn } from '@/lib/utils'

interface BlowableBubbleProps {
  bubble: Bubble
  initialSize: number
  onConsumeLiquid: (amount: number) => boolean
  onComplete: (bubble: Bubble, size: number) => void
  onPoke: (bubble: Bubble, instanceId?: string) => void
  onCut: (bubble: Bubble, cutPosition: number) => { left: Bubble; right: Bubble } | null
  onRemove: () => void
  onOpen?: (bubble: Bubble, instanceId?: string) => void
  className?: string
  position?: { x: number; y: number }
  velocity?: { vx: number; vy: number }
  isCompleted?: boolean
  onSizeChange?: (size: number) => void
  instanceId?: string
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

export function BlowableBubble({
  bubble,
  initialSize,
  onConsumeLiquid,
  onComplete,
  onPoke,
  onCut,
  onRemove,
  onOpen,
  className,
  position,
  velocity,
  isCompleted = false,
  onSizeChange,
  instanceId,
}: BlowableBubbleProps) {
  const [isBlowing, setIsBlowing] = useState(false)
  const [currentSize, setCurrentSize] = useState(initialSize)
  const [isComplete, setIsComplete] = useState(isCompleted)
  const [isPoked, setIsPoked] = useState(false)
  const [isCutting, setIsCutting] = useState(false)
  const [cutStartPos, setCutStartPos] = useState<{ x: number; y: number } | null>(null)
  
  const animationFrameRef = useRef<number | null>(null)
  const isBlowingRef = useRef<boolean>(false)
  const startTimeRef = useRef<number>(0)
  const lastConsumeTimeRef = useRef<number>(0)
  const lastSizeRef = useRef<number>(initialSize)
  const bubbleRef = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  // 同步 isCompleted prop
  useEffect(() => {
    setIsComplete(isCompleted)
    if (!isCompleted) {
      setIsPoked(false)
      setIsCutting(false)
      setCutStartPos(null)
    }
  }, [isCompleted])

  // 初始化大小 - 只在非完成狀態且非正在吹時重置
  useEffect(() => {
    if (!isComplete && !isBlowing && !isBlowingRef.current) {
      setCurrentSize(initialSize)
      lastSizeRef.current = initialSize
    }
  }, [initialSize, isComplete, isBlowing])

  // 自動開始吹泡泡 - 當組件首次渲染且未完成時自動開始
  const autoStartRef = useRef(false)
  const onConsumeLiquidRef = useRef(onConsumeLiquid)
  const onSizeChangeRef = useRef(onSizeChange)
  const onCompleteRef = useRef(onComplete)
  const bubbleRefForAutoStart = useRef(bubble)
  
  // 更新 refs
  useEffect(() => {
    onConsumeLiquidRef.current = onConsumeLiquid
    onSizeChangeRef.current = onSizeChange
    onCompleteRef.current = onComplete
    bubbleRefForAutoStart.current = bubble
  }, [onConsumeLiquid, onSizeChange, onComplete, bubble])
  
  useEffect(() => {
    // 只在首次渲染且未完成時自動開始（沒有 position 表示是正在吹的泡泡）
    if (!autoStartRef.current && !isComplete && !isPoked && position === undefined && !isBlowingRef.current) {
      autoStartRef.current = true
      // 延遲一點點，確保組件完全渲染
      const timer = setTimeout(() => {
        if (!isBlowingRef.current && !isComplete && !isPoked) {
          // 直接調用內部邏輯，不通過事件
          isBlowingRef.current = true
          setIsBlowing(true)
          setCurrentSize(initialSize)
          lastSizeRef.current = initialSize
          startTimeRef.current = Date.now()
          lastConsumeTimeRef.current = Date.now()
          
          const MIN_SIZE = 50
          const MAX_SIZE = 300
          const DURATION = 5000
          const CONSUME_INTERVAL = 100
          
          const animate = () => {
            if (!isBlowingRef.current) {
              if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current)
                animationFrameRef.current = null
              }
              return
            }
            
            const elapsed = Date.now() - startTimeRef.current
            const progress = Math.min(elapsed / DURATION, 1)
            const easeOut = 1 - Math.pow(1 - progress, 3)
            const newSize = MIN_SIZE + (MAX_SIZE - MIN_SIZE) * easeOut
            
            const now = Date.now()
            let shouldContinue = true
            
            if (now - lastConsumeTimeRef.current >= CONSUME_INTERVAL) {
              const lastSize = lastSizeRef.current
              const consumeAmount = 1 + (newSize - MIN_SIZE) / (MAX_SIZE - MIN_SIZE) * 19
              const lastConsume = 1 + (lastSize - MIN_SIZE) / (MAX_SIZE - MIN_SIZE) * 19
              const deltaConsume = consumeAmount - lastConsume
              
              if (deltaConsume > 0) {
                const success = onConsumeLiquidRef.current(deltaConsume)
                if (!success) {
                  isBlowingRef.current = false
                  setIsBlowing(false)
                  shouldContinue = false
                }
              }
              
              lastConsumeTimeRef.current = now
            }
            
            if (shouldContinue) {
              setCurrentSize(newSize)
              lastSizeRef.current = newSize
              
              if (onSizeChangeRef.current) {
                onSizeChangeRef.current(newSize)
              }
            }
            
            if (shouldContinue && progress < 1 && isBlowingRef.current) {
              animationFrameRef.current = requestAnimationFrame(animate)
            } else if (shouldContinue) {
              isBlowingRef.current = false
              setIsBlowing(false)
              const finalSize = lastSizeRef.current
              if (finalSize > initialSize * 1.1) {
                setIsComplete(true)
                onCompleteRef.current(bubbleRefForAutoStart.current, finalSize)
              } else {
                setCurrentSize(initialSize)
                lastSizeRef.current = initialSize
              }
            }
          }
          
          animationFrameRef.current = requestAnimationFrame(animate)
        }
      }, 150)
      
      return () => clearTimeout(timer)
    }
  }, [isComplete, isPoked, position]) // eslint-disable-line react-hooks/exhaustive-deps

  // 停止吹泡泡
  const handleBlowEnd = useCallback(() => {
    isBlowingRef.current = false
    setIsBlowing(false)
    
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
      animationFrameRef.current = null
    }
    
    // 使用 lastSizeRef 來檢查，因為 currentSize 可能還沒更新
    const finalSize = lastSizeRef.current
    
    // 如果泡泡變大超過10%，標記為完成
    if (!isComplete && finalSize > initialSize * 1.1) {
      setIsComplete(true)
      onComplete(bubble, finalSize)
    } else if (!isComplete) {
      // 太小，恢復初始大小
      setCurrentSize(initialSize)
      lastSizeRef.current = initialSize
    }
  }, [isComplete, initialSize, bubble, onComplete])

  // 開始吹泡泡
  const handleBlowStart = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (isComplete || isPoked || isBlowingRef.current) {
      return
    }
    isBlowingRef.current = true
    setIsBlowing(true)
    setCurrentSize(initialSize)
    lastSizeRef.current = initialSize
    startTimeRef.current = Date.now()
    lastConsumeTimeRef.current = Date.now()
    
    const MIN_SIZE = 50
    const MAX_SIZE = 300
    const DURATION = 5000 // 5秒達到最大
    const CONSUME_INTERVAL = 100 // 每100ms檢查一次消耗
    
    const animate = () => {
      if (!isBlowingRef.current) {
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current)
          animationFrameRef.current = null
        }
        return
      }
      
      const elapsed = Date.now() - startTimeRef.current
      const progress = Math.min(elapsed / DURATION, 1)
      const easeOut = 1 - Math.pow(1 - progress, 3) // cubic ease-out
      const newSize = MIN_SIZE + (MAX_SIZE - MIN_SIZE) * easeOut
      
      // 先計算消耗量（在更新 lastSizeRef 之前）
      const now = Date.now()
      let shouldContinue = true
      
      if (now - lastConsumeTimeRef.current >= CONSUME_INTERVAL) {
        const lastSize = lastSizeRef.current
        const consumeAmount = 1 + (newSize - MIN_SIZE) / (MAX_SIZE - MIN_SIZE) * 19
        const lastConsume = 1 + (lastSize - MIN_SIZE) / (MAX_SIZE - MIN_SIZE) * 19
        const deltaConsume = consumeAmount - lastConsume
        
        if (deltaConsume > 0) {
          const success = onConsumeLiquid(deltaConsume)
          if (!success) {
            handleBlowEnd()
            shouldContinue = false
          }
        }
        
        lastConsumeTimeRef.current = now
      }
      
      // 只有在應該繼續時才更新大小
      if (shouldContinue) {
        // 強制更新大小
        setCurrentSize(newSize)
        lastSizeRef.current = newSize
        
        // 通知父組件大小變化
        if (onSizeChange) {
          onSizeChange(newSize)
        }
      }
      
      if (shouldContinue && progress < 1 && isBlowingRef.current) {
        animationFrameRef.current = requestAnimationFrame(animate)
      } else if (shouldContinue) {
        handleBlowEnd()
      }
    }
    
    animationFrameRef.current = requestAnimationFrame(animate)
  }, [isComplete, isPoked, initialSize, onSizeChange, onConsumeLiquid, handleBlowEnd])

  // 戳破泡泡
  const handlePoke = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!isComplete || isPoked) return
    
    setIsPoked(true)
    onPoke(bubble, instanceId)
    
    setTimeout(() => {
      onRemove()
    }, 500)
  }

  // 切割開始
  const handleCutStart = (e: React.MouseEvent | React.TouchEvent) => {
    if ('stopPropagation' in e) {
      e.stopPropagation()
    }
    if (!isComplete || isPoked) return
    
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY
    
    const rect = bubbleRef.current?.getBoundingClientRect()
    if (rect) {
      setCutStartPos({
        x: clientX - rect.left,
        y: clientY - rect.top,
      })
      setIsCutting(true)
    }
  }

  // 切割進行中
  const handleCutMove = (e: React.MouseEvent | React.TouchEvent) => {
    if ('stopPropagation' in e) {
      e.stopPropagation()
    }
    if (!isCutting || !cutStartPos || !bubbleRef.current) return
    
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY
    
    const rect = bubbleRef.current.getBoundingClientRect()
    const currentX = clientX - rect.left
    const currentY = clientY - rect.top
    
    x.set(currentX)
    y.set(currentY)
    
    const distance = Math.sqrt(
      Math.pow(currentX - cutStartPos.x, 2) + Math.pow(currentY - cutStartPos.y, 2)
    )
    
    if (distance > currentSize * 0.3) {
      const centerX = currentSize / 2
      const cutX = (currentX - centerX) / (currentSize / 2)
      
      const result = onCut(bubble, cutX)
      if (result) {
        setIsCutting(false)
        setCutStartPos(null)
        onRemove()
      }
    }
  }

  // 切割結束
  const handleCutEnd = () => {
    setIsCutting(false)
    setCutStartPos(null)
  }

  // 清理
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [])

  // 如果被戳破，顯示爆裂動畫
  if (isPoked) {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ scale: 1, opacity: 1 }}
          animate={{ scale: 1.5, opacity: 0 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="relative"
        >
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className={cn(
                'absolute w-3 h-3 rounded-full',
                `bg-gradient-to-br ${getTagGradient(bubble.tags)}`,
                'backdrop-blur-sm'
              )}
              initial={{
                x: currentSize / 2,
                y: currentSize / 2,
                scale: 1,
                opacity: 1,
              }}
              animate={{
                x: currentSize / 2 + Math.cos((i * Math.PI * 2) / 8) * 100,
                y: currentSize / 2 + Math.sin((i * Math.PI * 2) / 8) * 100,
                scale: 0,
                opacity: 0,
              }}
              transition={{
                duration: 0.5,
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
      ref={bubbleRef}
      className={cn('relative', className)}
      style={{
        pointerEvents: 'auto',
        ...(position && { left: `${position.x}px`, top: `${position.y}px` }),
      }}
      animate={{
        width: currentSize,
        height: currentSize,
        y: isComplete ? [0, -10, 0] : 0,
      }}
      transition={{
        width: { duration: 0.1, ease: 'linear' },
        height: { duration: 0.1, ease: 'linear' },
        y: {
          duration: 3,
          repeat: isComplete ? Infinity : 0,
          ease: 'easeInOut',
        },
      }}
      onPointerDown={(e) => {
        e.stopPropagation()
        if (!isComplete) {
          handleBlowStart(e)
        } else {
          handleCutStart(e)
        }
      }}
      onPointerUp={(e) => {
        e.stopPropagation()
        if (!isComplete) {
          handleBlowEnd()
        } else {
          handleCutEnd()
        }
      }}
      onPointerLeave={(e) => {
        e.stopPropagation()
        if (!isComplete) {
          handleBlowEnd()
        }
      }}
      onPointerMove={(e) => {
        e.stopPropagation()
        if (isCutting) {
          handleCutMove(e)
        }
      }}
      onClick={(e) => {
        e.stopPropagation()
        if (isComplete && !isCutting && !isPoked) {
          onOpen?.(bubble, instanceId)
        }
      }}
      onContextMenu={(e) => {
        e.preventDefault()
        e.stopPropagation()
        if (isComplete && !isCutting && !isPoked) {
          handlePoke(e)
        }
      }}
    >
      {/* 主泡泡 */}
      <motion.div
        className={cn(
          'relative rounded-full overflow-hidden',
          'backdrop-blur-xl border-2 border-white/30',
          'shadow-2xl',
          'flex items-center justify-center',
          isComplete ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
        )}
        style={{
          width: `${currentSize}px`,
          height: `${currentSize}px`,
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          background: `radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.4), rgba(59, 130, 246, 0.2), rgba(139, 92, 246, 0.15), rgba(236, 72, 153, 0.1))`,
        }}
        animate={{
          scale: isBlowing ? [1, 1.05, 1] : [1, 1.01, 1],
        }}
        transition={{
          scale: {
            duration: isBlowing ? 0.3 : 2,
            repeat: Infinity,
            ease: 'easeInOut',
          },
        }}
      >
        {/* 虹彩漸層效果 */}
        <motion.div
          className="absolute inset-0 rounded-full opacity-50"
          style={{
            background: `linear-gradient(135deg, 
              rgba(255, 255, 255, 0.6) 0%, 
              rgba(59, 130, 246, 0.5) 15%, 
              rgba(236, 72, 153, 0.4) 30%, 
              rgba(139, 92, 246, 0.5) 50%, 
              rgba(59, 130, 246, 0.4) 70%, 
              rgba(236, 72, 153, 0.5) 85%, 
              rgba(255, 255, 255, 0.6) 100%)`,
            backgroundSize: '200% 200%',
          }}
          animate={{
            backgroundPosition: ['0% 0%', '100% 100%', '0% 0%'],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
        
        {/* 高光反射點 */}
        <motion.div
          className="absolute rounded-full"
          style={{
            width: '30%',
            height: '30%',
            top: '15%',
            left: '20%',
            background: 'radial-gradient(circle, rgba(255, 255, 255, 0.8) 0%, rgba(255, 255, 255, 0.3) 50%, transparent 100%)',
            filter: 'blur(2px)',
          }}
          animate={{
            opacity: [0.6, 0.9, 0.6],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />

        {/* 內容區域 */}
        <AnimatePresence mode="wait">
          {isComplete ? (
            <motion.div
              key="content"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute inset-0 w-full h-full"
            >
              {/* 顯示影片 */}
              {bubble.video ? (
                <>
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
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-4 bg-gradient-to-br from-black/60 via-black/40 to-transparent rounded-full">
                    {currentSize >= 150 && (
                      <div className="flex flex-wrap gap-1 mb-2 justify-center">
                        {bubble.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag.id}
                            className={cn(
                              'px-2 py-1 rounded-full text-[11px] font-semibold',
                              'backdrop-blur-md border border-white/40 shadow-lg',
                              tag.color === 'blue' && 'bg-blue-500/40 text-blue-100',
                              tag.color === 'pink' && 'bg-pink-500/40 text-pink-100',
                              tag.color === 'purple' && 'bg-purple-500/40 text-purple-100'
                            )}
                          >
                            #{tag.name}
                          </span>
                        ))}
                      </div>
                    )}
                    <p className="text-white text-sm font-bold line-clamp-2 text-center drop-shadow-2xl px-2">
                      {bubble.title}
                    </p>
                  </div>
                  
                  {/* 右鍵提示 */}
                  <div className="absolute top-2 right-2 px-2 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/30 text-white text-[10px] z-20">
                    右鍵戳破
                  </div>
                </>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center bg-gradient-to-br from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-full">
                  {currentSize >= 150 && (
                    <div className="flex flex-wrap gap-1 mb-3 justify-center">
                      {bubble.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag.id}
                          className={cn(
                            'px-2 py-1 rounded-full text-[11px] font-semibold',
                            'backdrop-blur-md border border-white/40 shadow-lg',
                            tag.color === 'blue' && 'bg-blue-500/40 text-blue-100',
                            tag.color === 'pink' && 'bg-pink-500/40 text-pink-100',
                            tag.color === 'purple' && 'bg-purple-500/40 text-purple-100'
                          )}
                        >
                          #{tag.name}
                        </span>
                      ))}
                    </div>
                  )}
                  <p className="text-white text-sm font-bold line-clamp-2 drop-shadow-2xl px-2">
                    {bubble.title}
                  </p>
                  <div className="absolute top-2 right-2 px-2 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/30 text-white text-[10px] z-20">
                    右鍵戳破
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <motion.div
                className="w-4 h-4 rounded-full bg-white/40"
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.4, 0.8, 0.4],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* 切割線指示 */}
        {isCutting && cutStartPos && (
          <motion.div
            className="absolute inset-0 pointer-events-none z-30"
            style={{
              background: `linear-gradient(${Math.atan2(
                (y.get() || 0) - cutStartPos.y,
                (x.get() || 0) - cutStartPos.x
              ) * (180 / Math.PI)}deg, transparent 0%, rgba(255,255,255,0.6) 50%, transparent 100%)`,
            }}
          />
        )}
      </motion.div>
    </motion.div>
  )
}
