/**
 * BlowButton - PRESS AND HOLD 按鈕
 * 用於吹泡泡互動
 */

'use client'

import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { Search } from 'lucide-react'
import { cn } from '@/lib/utils'

interface BlowButtonProps {
  onBlowComplete: () => void
  onConsumeLiquid?: () => boolean
  hasEnoughLiquid?: boolean
  className?: string
}

export function BlowButton({ onBlowComplete, onConsumeLiquid, hasEnoughLiquid = true, className }: BlowButtonProps) {
  const [isPressed, setIsPressed] = useState(false)
  const [progress, setProgress] = useState(0)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const handleMouseDown = () => {
    // 防止重複觸發
    if (isPressed) return
    
    // 檢查是否有足夠的泡泡液
    if (!hasEnoughLiquid) {
      // 商用級：使用更友好的提示方式
      const message = '泡泡液不足！請完成里程碑獲得更多泡泡液。'
      console.warn(message)
      if (typeof window !== 'undefined') {
        alert(message) // 未來可替換為Toast組件
      }
      return
    }

    setIsPressed(true)
    setProgress(0)

    // 模擬進度條充滿（1.5秒）
    const startTime = Date.now()
    const duration = 1500

    const updateProgress = () => {
      // 如果已經釋放按鈕，停止更新
      if (!isPressed && timerRef.current) {
        clearTimeout(timerRef.current)
        timerRef.current = null
        return
      }
      
      const elapsed = Date.now() - startTime
      const newProgress = Math.min((elapsed / duration) * 100, 100)
      setProgress(newProgress)

      if (newProgress < 100) {
        timerRef.current = setTimeout(updateProgress, 16)
      } else {
        // 消耗泡泡液
        if (onConsumeLiquid) {
          try {
            const success = onConsumeLiquid()
            if (!success) {
              setIsPressed(false)
              setProgress(0)
              if (timerRef.current) {
                clearTimeout(timerRef.current)
                timerRef.current = null
              }
              return
            }
          } catch (error) {
            console.error('消耗泡泡液失敗:', error)
            setIsPressed(false)
            setProgress(0)
            if (timerRef.current) {
              clearTimeout(timerRef.current)
              timerRef.current = null
            }
            return
          }
        }
        
        // 完成後觸發回調
        try {
          onBlowComplete()
        } catch (error) {
          console.error('吹泡泡完成回調失敗:', error)
        }
        
        setIsPressed(false)
        setProgress(0)
        if (timerRef.current) {
          clearTimeout(timerRef.current)
          timerRef.current = null
        }
      }
    }

    updateProgress()
  }

  const handleMouseUp = () => {
    setIsPressed(false)
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
    setProgress(0)
  }

  return (
    <motion.button
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchStart={handleMouseDown}
      onTouchEnd={handleMouseUp}
      className={cn(
        'relative px-8 py-4 rounded-full',
        hasEnoughLiquid
          ? 'bg-white/20 backdrop-blur-md border-2 border-bubble-blue hover:bg-white/30'
          : 'bg-white/10 backdrop-blur-md border-2 border-red-400/50 opacity-50 cursor-not-allowed',
        'text-white font-semibold',
        'flex items-center gap-3',
        'transition-colors',
        'overflow-hidden',
        className
      )}
      disabled={!hasEnoughLiquid}
      whileTap={{ scale: 0.95 }}
      animate={isPressed ? { scale: 1.05 } : { scale: 1 }}
    >
      {/* 進度條背景 */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-bubble-blue to-bubble-purple"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: progress / 100 }}
        style={{ transformOrigin: 'left' }}
      />

      {/* 內容 */}
      <span className="relative z-10">PRESS AND HOLD</span>
      <div className="relative z-10 w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
        <Search className="w-3 h-3 text-white" />
      </div>
    </motion.button>
  )
}
