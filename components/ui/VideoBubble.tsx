/**
 * VideoBubble - 內嵌影片播放器的泡泡組件
 * 根據示範圖片，泡泡應該包含影片播放器，更像真實的泡泡
 */

'use client'

import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Pause, SkipBack, SkipForward, Volume2, Heart, MessageCircle, Share2 } from 'lucide-react'
import type { Bubble, InteractionType, Tag } from '@/types'
import { cn } from '@/lib/utils'

interface VideoBubbleProps {
  bubble: Bubble
  onInteraction: (tagId: string, type: InteractionType, tagName: string) => void
  onPokeComplete?: (bubble: Bubble) => void
  className?: string
}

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

export function VideoBubble({ bubble, onInteraction, onPokeComplete, className }: VideoBubbleProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [showControls, setShowControls] = useState(true)
  const [isLiked, setIsLiked] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause()
      } else {
        videoRef.current.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime)
      setDuration(videoRef.current.duration || 0)
    }
  }

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (videoRef.current && duration) {
      const rect = e.currentTarget.getBoundingClientRect()
      const clickX = e.clientX - rect.left
      const percentage = clickX / rect.width
      videoRef.current.currentTime = percentage * duration
    }
  }

  const handleLike = () => {
    setIsLiked(!isLiked)
    // 觸發 Blow 互動（不需要消耗泡泡液，這是輕量互動）
    bubble.tags.forEach((tag) => {
      onInteraction(tag.id, 'blow', tag.name)
    })
  }

  const handleComment = () => {
    // 觸發 Poke 互動，顯示評論
    bubble.tags.forEach((tag) => {
      onInteraction(tag.id, 'poke', tag.name)
    })
    if (onPokeComplete) {
      onPokeComplete(bubble)
    }
  }

  const handleShare = () => {
    // 觸發 Blow 互動
    bubble.tags.forEach((tag) => {
      onInteraction(tag.id, 'blow', tag.name)
    })
  }

  // 處理切割互動（橫向滑動）
  const handlePan = (event: any, info: any) => {
    // 當橫向滑動速度超過閾值時觸發切割
    if (Math.abs(info.velocity.x) > 500) {
      bubble.tags.forEach((tag) => {
        onInteraction(tag.id, 'cut', tag.name)
      })
    }
  }

  const progress = duration ? (currentTime / duration) * 100 : 0

  return (
    <motion.div
      className={cn('relative', className)}
      animate={{
        y: [0, -15, 0],
      }}
      transition={{
        duration: 6,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onPan={handlePan}
    >
      {/* 主泡泡容器 - 更像真實的泡泡 */}
      <div
        className={cn(
          'relative rounded-full overflow-hidden',
          'backdrop-blur-xl border-2 border-white/30',
          'shadow-2xl',
          'w-full aspect-video max-w-2xl mx-auto'
        )}
        style={{
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          background: `radial-gradient(circle at 30% 30%, rgba(59, 130, 246, 0.3), rgba(139, 92, 246, 0.2), rgba(236, 72, 153, 0.1))`,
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

        {/* 影片播放器 */}
        <div className="relative w-full h-full flex items-center justify-center">
          {bubble.video ? (
            <>
              <video
                ref={videoRef}
                src={bubble.video.url}
                poster={bubble.video.thumbnail}
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleTimeUpdate}
                className="w-full h-full object-cover rounded-full"
                onClick={handlePlayPause}
              />

              {/* 標題覆蓋層 - 修復文字溢出 */}
              <div className="absolute top-4 left-4 right-4 z-10">
                <div className="bg-black/50 backdrop-blur-sm rounded-lg px-4 py-2 border border-white/20 max-w-[calc(100%-8rem)]">
                  <p className="text-white text-sm font-medium line-clamp-2 break-words">
                    {bubble.title}
                  </p>
                </div>
              </div>

              {/* 社交統計 */}
              <div className="absolute top-4 right-4 z-10 flex gap-3">
                <div className="bg-black/50 backdrop-blur-sm rounded-lg px-3 py-1.5 flex items-center gap-1.5 border border-white/20">
                  <MessageCircle className="w-4 h-4 text-white" />
                  <span className="text-white text-xs">{bubble.socialStats?.comments || 0}</span>
                </div>
                <div className="bg-black/50 backdrop-blur-sm rounded-lg px-3 py-1.5 flex items-center gap-1.5 border border-white/20">
                  <Heart className="w-4 h-4 text-white" />
                  <span className="text-white text-xs">{bubble.socialStats?.likes || 0}</span>
                </div>
                <div className="bg-black/50 backdrop-blur-sm rounded-lg px-3 py-1.5 flex items-center gap-1.5 border border-white/20">
                  <Share2 className="w-4 h-4 text-white" />
                  <span className="text-white text-xs">{bubble.socialStats?.shares || 0}</span>
                </div>
              </div>

              {/* 播放控制 */}
              <AnimatePresence>
                {showControls && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 z-10"
                  >
                    {/* 進度條 */}
                    <div
                      className="w-full h-1 bg-white/20 rounded-full mb-3 cursor-pointer"
                      onClick={handleProgressClick}
                    >
                      <motion.div
                        className="h-full bg-red-500 rounded-full"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    {/* 控制按鈕 */}
                    <div className="flex items-center justify-center gap-4">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          if (videoRef.current) {
                            videoRef.current.currentTime = Math.max(0, currentTime - 10)
                          }
                        }}
                        className="w-8 h-8 flex items-center justify-center text-white hover:bg-white/20 rounded-full transition-colors"
                      >
                        <SkipBack className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handlePlayPause()
                        }}
                        className="w-10 h-10 flex items-center justify-center text-white hover:bg-white/20 rounded-full transition-colors"
                      >
                        {isPlaying ? (
                          <Pause className="w-5 h-5" />
                        ) : (
                          <Play className="w-5 h-5" />
                        )}
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          if (videoRef.current) {
                            videoRef.current.currentTime = Math.min(duration, currentTime + 10)
                          }
                        }}
                        className="w-8 h-8 flex items-center justify-center text-white hover:bg-white/20 rounded-full transition-colors"
                      >
                        <SkipForward className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                        }}
                        className="w-8 h-8 flex items-center justify-center text-white hover:bg-white/20 rounded-full transition-colors"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <p className="text-white/60">無影片內容</p>
            </div>
          )}
        </div>
      </div>

      {/* 互動按鈕（右側） */}
      <div className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-12 flex flex-col gap-4 z-20">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={handleLike}
          className={cn(
            'w-12 h-12 rounded-full backdrop-blur-md border-2 border-white/30 flex items-center justify-center transition-colors',
            isLiked ? 'bg-red-500/50' : 'bg-white/10 hover:bg-white/20'
          )}
        >
          <Heart className={cn('w-5 h-5', isLiked ? 'text-red-500 fill-red-500' : 'text-white')} />
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={handleComment}
          className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border-2 border-white/30 flex items-center justify-center hover:bg-white/20 transition-colors"
        >
          <MessageCircle className="w-5 h-5 text-white" />
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={handleShare}
          className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border-2 border-white/30 flex items-center justify-center hover:bg-white/20 transition-colors"
        >
          <Share2 className="w-5 h-5 text-white" />
        </motion.button>
      </div>
    </motion.div>
  )
}
