/**
 * BubbleLiquidDisplay - 泡泡液顯示組件
 * 顯示當前泡泡液量和消耗狀態
 */

'use client'

import { motion } from 'framer-motion'
import { Droplet } from 'lucide-react'
import type { BubbleLiquid } from '@/types'
import { cn } from '@/lib/utils'

interface BubbleLiquidDisplayProps {
  bubbleLiquid: BubbleLiquid
  className?: string
}

export function BubbleLiquidDisplay({ bubbleLiquid, className }: BubbleLiquidDisplayProps) {
  const percentage = (bubbleLiquid.current / bubbleLiquid.max) * 100
  const isLow = bubbleLiquid.current < 20

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Droplet className={cn('w-5 h-5', isLow ? 'text-red-400' : 'text-blue-400')} />
      <div className="flex-1 min-w-[100px]">
        <div className="flex items-center justify-between mb-1">
          <span className="text-white text-sm font-medium">
            {bubbleLiquid.current.toFixed(1)} / {bubbleLiquid.max} mL
          </span>
          {isLow && (
            <span className="text-red-400 text-xs">泡泡液不足</span>
          )}
        </div>
        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className={cn(
              'h-full rounded-full',
              isLow ? 'bg-red-500' : 'bg-gradient-to-r from-blue-400 to-purple-400'
            )}
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>
    </div>
  )
}
