/**
 * BubbleLiquidBottle - 泡泡液罐子組件
 * 可以點選開始吹泡泡
 */

'use client'

import { motion } from 'framer-motion'
import { Droplet } from 'lucide-react'
import type { BubbleLiquid } from '@/types'
import { cn } from '@/lib/utils'

interface BubbleLiquidBottleProps {
  bubbleLiquid: BubbleLiquid
  onStartBlow: () => void
  hasEnoughLiquid: boolean
  className?: string
}

export function BubbleLiquidBottle({ 
  bubbleLiquid, 
  onStartBlow,
  hasEnoughLiquid,
  className 
}: BubbleLiquidBottleProps) {
  const percentage = (bubbleLiquid.current / bubbleLiquid.max) * 100
  const isLow = bubbleLiquid.current < 20

  return (
    <motion.div
      className={cn('relative flex flex-col items-center', className)}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      {/* 罐子容器 */}
      <motion.button
        onClick={hasEnoughLiquid ? onStartBlow : undefined}
        disabled={!hasEnoughLiquid}
        className={cn(
          'relative w-32 h-48 rounded-b-3xl rounded-t-lg',
          'border-4 border-white/30',
          'backdrop-blur-xl bg-gradient-to-b from-blue-500/20 to-purple-500/20',
          'shadow-2xl',
          'flex flex-col justify-end',
          'overflow-hidden',
          'outline-none focus:outline-none',
          hasEnoughLiquid 
            ? 'cursor-pointer hover:border-white/50 transition-colors' 
            : 'opacity-50 cursor-not-allowed'
        )}
        style={{
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
        }}
        onMouseDown={(e) => e.preventDefault()}
      >
        {/* 泡泡液 */}
        <motion.div
          className={cn(
            'w-full rounded-b-2xl',
            isLow 
              ? 'bg-gradient-to-t from-red-500/80 to-red-400/60' 
              : 'bg-gradient-to-t from-blue-400/80 via-purple-400/70 to-pink-400/60'
          )}
          initial={{ height: 0 }}
          animate={{ height: `${percentage}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          style={{
            minHeight: percentage > 0 ? '8px' : '0',
          }}
        >
          {/* 液體波紋效果 */}
          <motion.div
            className="absolute inset-0 opacity-30"
            animate={{
              background: [
                'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
                'linear-gradient(180deg, transparent, rgba(255,255,255,0.3), transparent)',
                'linear-gradient(270deg, transparent, rgba(255,255,255,0.3), transparent)',
                'linear-gradient(360deg, transparent, rgba(255,255,255,0.3), transparent)',
              ],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        </motion.div>

        {/* 罐子標籤 */}
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 text-center">
          <Droplet className={cn('w-6 h-6 mx-auto mb-1', isLow ? 'text-red-400' : 'text-blue-300')} />
          <div className="text-white text-xs font-semibold drop-shadow-lg">
            {bubbleLiquid.current.toFixed(1)} / {bubbleLiquid.max} mL
          </div>
        </div>

        {/* 點擊提示 */}
        {hasEnoughLiquid && (
          <motion.div
            className="absolute bottom-2 left-1/2 transform -translate-x-1/2 text-white/80 text-xs text-center"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            點擊開始吹泡泡
          </motion.div>
        )}

        {!hasEnoughLiquid && (
          <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 text-red-400 text-xs text-center">
            泡泡液不足
          </div>
        )}
      </motion.button>
    </motion.div>
  )
}

