/**
 * MAP_ThresholdModal - 門檻達成通知模態框
 * 
 * 當觸發門檻時，顯示一個「驚喜感」十足的彈窗
 * 顯示：「你已解鎖 [主題名稱] 的門檻！目前有 X 位目標一致的夥伴正在進行里程碑。」
 * 按鈕：[ 解鎖互助社群 ]
 */

'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { X, Users, Sparkles } from 'lucide-react'
import type { ThresholdEvent } from '@/types'
import { cn } from '@/lib/utils'

interface MAP_ThresholdModalProps {
  event: ThresholdEvent | null
  onClose: () => void
  onUnlockCommunity?: () => void
}

export function MAP_ThresholdModal({
  event,
  onClose,
  onUnlockCommunity,
}: MAP_ThresholdModalProps) {
  if (!event) return null

  return (
    <AnimatePresence>
      {event && (
        <>
          {/* 背景遮罩 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />

          {/* 模態框內容 */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 50 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className={cn(
                'relative w-full max-w-md p-8 rounded-3xl',
                'bg-gradient-to-br from-bubble-blue/30 via-bubble-pink/30 to-bubble-purple/30',
                'backdrop-blur-xl border border-white/30',
                'shadow-2xl'
              )}
              style={{
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* 關閉按鈕 */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4 text-white" />
              </button>

              {/* 裝飾性光效 */}
              <motion.div
                className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-bubble-pink/30 blur-3xl"
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.3, 0.5, 0.3],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />

              {/* 內容區域 */}
              <div className="relative z-10">
                {/* 圖示 */}
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                  className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-bubble-blue to-bubble-purple flex items-center justify-center shadow-lg"
                >
                  <Sparkles className="w-10 h-10 text-white" />
                </motion.div>

                {/* 標題 */}
                <motion.h2
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-3xl font-bold text-white text-center mb-4 drop-shadow-lg"
                >
                  門檻已解鎖！
                </motion.h2>

                {/* 主題名稱 */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-center mb-6"
                >
                  <p className="text-white/90 text-lg mb-2">
                    你已解鎖
                  </p>
                  <div className="inline-block px-4 py-2 rounded-full bg-white/20 backdrop-blur-sm border border-white/30">
                    <span className="text-white font-semibold text-xl">
                      #{event.tagName}
                    </span>
                  </div>
                  <p className="text-white/90 text-lg mt-2">
                    的門檻！
                  </p>
                </motion.div>

                {/* 夥伴資訊 */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="flex items-center justify-center gap-2 mb-8 p-4 rounded-xl bg-white/10 backdrop-blur-sm"
                >
                  <Users className="w-5 h-5 text-white" />
                  <p className="text-white text-sm">
                    目前有{' '}
                    <span className="font-bold text-lg">
                      {event.partnerCount || 15}
                    </span>{' '}
                    位目標一致的夥伴正在進行里程碑
                  </p>
                </motion.div>

                {/* 解鎖按鈕 */}
                <motion.button
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  onClick={() => {
                    if (onUnlockCommunity) {
                      onUnlockCommunity()
                    }
                    onClose()
                  }}
                  className={cn(
                    'w-full py-4 rounded-xl',
                    'bg-gradient-to-r from-bubble-blue to-bubble-purple',
                    'text-white font-bold text-lg',
                    'shadow-lg hover:shadow-xl',
                    'transition-all duration-200',
                    'hover:scale-105 active:scale-95'
                  )}
                >
                  解鎖互助社群
                </motion.button>

                {/* 分數顯示 */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.7 }}
                  className="mt-4 text-center"
                >
                  <p className="text-white/60 text-xs">
                    興趣分數：{event.score} 分
                  </p>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}
