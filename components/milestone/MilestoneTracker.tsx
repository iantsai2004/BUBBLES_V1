/**
 * MilestoneTracker - 里程碑追蹤組件
 * 
 * 功能：
 * 1. 顯示目標名稱與進度條（與泡泡顏色呼應）
 * 2. ActionList：每一項行動點點擊後有「打勾感」的觸覺反饋
 * 3. Social Proof：顯示「其他夥伴剛完成了此步驟」的即時通知小氣泡
 */

'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, CheckCircle2 } from 'lucide-react'
import type { Milestone, ActionItem } from '@/types'
import { cn } from '@/lib/utils'

interface MilestoneTrackerProps {
  milestone: Milestone
  onActionComplete?: (actionId: string) => void
  onMilestoneReward?: (milestoneId: string, reward: number) => void
  className?: string
}

/**
 * 模擬社交證明通知
 */
const socialProofMessages = [
  '小美剛完成了此步驟',
  '阿明正在進行中',
  '3 位夥伴剛完成',
  '你領先了 80% 的夥伴',
]

export function MilestoneTracker({
  milestone,
  onActionComplete,
  onMilestoneReward,
  className,
}: MilestoneTrackerProps) {
  const [completedActions, setCompletedActions] = useState<Set<string>>(
    new Set(milestone.actions.filter((a) => a.completed).map((a) => a.id))
  )
  const [showSocialProof, setShowSocialProof] = useState(false)
  const [socialProofMessage, setSocialProofMessage] = useState('')
  const [hasRewarded, setHasRewarded] = useState(false)

  /**
   * 處理行動項目完成
   */
  const handleActionComplete = (action: ActionItem) => {
    if (completedActions.has(action.id)) return

    setCompletedActions((prev) => new Set(prev).add(action.id))
    
    // 觸覺反饋（打勾感）
    if (navigator.vibrate) {
      navigator.vibrate(50)
    }

    // 顯示社交證明
    const randomMessage =
      socialProofMessages[
        Math.floor(Math.random() * socialProofMessages.length)
      ]
    setSocialProofMessage(randomMessage)
    setShowSocialProof(true)

    setTimeout(() => {
      setShowSocialProof(false)
    }, 3000)

    if (onActionComplete) {
      onActionComplete(action.id)
    }

    // 檢查是否所有行動都完成，如果是則發放獎勵
    const allCompleted = milestone.actions.every((a) => 
      a.id === action.id || completedActions.has(a.id)
    )
    if (allCompleted && !hasRewarded && onMilestoneReward) {
      setHasRewarded(true)
      onMilestoneReward(milestone.id, 10) // 獎勵 10mL 泡泡液
    }
  }

  const progress = milestone.progress

  return (
    <div className={cn('relative', className)}>
      {/* 社交證明通知小氣泡 */}
      <AnimatePresence>
        {showSocialProof && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.8 }}
            className="absolute -top-12 left-0 right-0 z-10"
          >
            <div className="bg-white/90 backdrop-blur-md rounded-full px-4 py-2 shadow-lg border border-white/20">
              <p className="text-sm text-gray-700 text-center">
                🎉 {socialProofMessage}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 主容器 - Glassmorphism */}
      <div
        className={cn(
          'relative p-6 rounded-3xl',
          'bg-gradient-to-br from-bubble-blue/20 to-bubble-purple/20',
          'backdrop-blur-xl border border-white/20',
          'shadow-2xl'
        )}
        style={{
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
        }}
      >
        {/* 目標名稱 */}
        <h2 className="text-2xl font-bold text-white mb-4 drop-shadow-lg">
          {milestone.title}
        </h2>

        {/* 描述 */}
        {milestone.description && (
          <p className="text-white/80 text-sm mb-6">{milestone.description}</p>
        )}

        {/* 進度條 */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-white/60 text-sm">進度</span>
            <span className="text-white font-semibold">{progress}%</span>
          </div>
          <div className="relative h-3 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className={cn(
                'h-full rounded-full',
                'bg-gradient-to-r from-bubble-blue via-bubble-pink to-bubble-purple'
              )}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
            {/* 進度條光澤效果 */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
              animate={{
                x: ['-100%', '200%'],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'linear',
              }}
            />
          </div>
        </div>

        {/* 行動列表 */}
        <div className="space-y-3">
          <h3 className="text-white font-semibold mb-3">行動步驟</h3>
          {milestone.actions.map((action, index) => {
            const isCompleted = completedActions.has(action.id)
            
            return (
              <motion.div
                key={action.id}
                className={cn(
                  'flex items-start gap-3 p-3 rounded-xl',
                  'bg-white/5 backdrop-blur-sm border border-white/10',
                  'transition-all duration-200',
                  isCompleted && 'bg-white/10 border-white/20'
                )}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {/* 完成按鈕 */}
                <button
                  onClick={() => handleActionComplete(action)}
                  className={cn(
                    'flex-shrink-0 w-6 h-6 rounded-full border-2',
                    'flex items-center justify-center',
                    'transition-all duration-200',
                    isCompleted
                      ? 'bg-bubble-blue border-bubble-blue'
                      : 'border-white/30 hover:border-white/50'
                  )}
                >
                  <AnimatePresence>
                    {isCompleted && (
                      <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0, rotate: 180 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                      >
                        <Check className="w-4 h-4 text-white" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </button>

                {/* 行動內容 */}
                <div className="flex-1">
                  <h4
                    className={cn(
                      'font-medium mb-1',
                      isCompleted
                        ? 'text-white/60 line-through'
                        : 'text-white'
                    )}
                  >
                    {action.title}
                  </h4>
                  {action.description && (
                    <p className="text-white/50 text-sm">{action.description}</p>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* 完成狀態 */}
        {progress === 100 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-6 p-4 rounded-xl bg-gradient-to-r from-bubble-blue/30 to-bubble-purple/30 border border-white/20"
          >
            <div className="flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                <span className="font-semibold">里程碑已完成！🎉</span>
              </div>
              {!hasRewarded && onMilestoneReward && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-sm"
                >
                  獲得泡泡液獎勵 10 mL (8/10)
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
