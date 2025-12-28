/**
 * Save 頁面 - 儲存的內容
 * 顯示用戶收藏的泡泡
 */

'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Sidebar } from '@/components/layout/Sidebar'
import { VideoBubble } from '@/components/ui/VideoBubble'
import { Trash2 } from 'lucide-react'
import type { Bubble } from '@/types'
import { cn } from '@/lib/utils'

export default function SavePage() {
  const router = useRouter()
  const [savedBubbles, setSavedBubbles] = useState<Bubble[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 從localStorage獲取收藏的泡泡（實際應該從API獲取）
    const saved = JSON.parse(localStorage.getItem('savedBubbles') || '[]')
    setSavedBubbles(saved)
    setLoading(false)
  }, [])

  const handleRemove = (bubbleId: string) => {
    const updated = savedBubbles.filter(b => b.id !== bubbleId)
    setSavedBubbles(updated)
    localStorage.setItem('savedBubbles', JSON.stringify(updated))
  }

  const handleBubbleClick = (bubble: Bubble) => {
    router.push(`/bubble/${bubble.id}`)
  }

  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <div className="flex-1 ml-20 p-8">
        <h1 className="text-3xl font-bold text-white mb-6 drop-shadow-lg">
          儲存的內容
        </h1>
        
        {loading ? (
          <div className="text-white">載入中...</div>
        ) : savedBubbles.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-white/60 text-lg mb-4">還沒有收藏任何內容</p>
            <p className="text-white/40 text-sm">
              在主頁長按泡泡讓它變大，然後點擊收藏按鈕來保存你喜歡的內容
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {savedBubbles.map((bubble) => (
              <div key={bubble.id} className="relative group">
                <div
                  className="cursor-pointer"
                  onClick={() => handleBubbleClick(bubble)}
                >
                  <VideoBubble
                    bubble={bubble}
                    onInteraction={() => {}}
                    onPokeComplete={() => {}}
                  />
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleRemove(bubble.id)
                  }}
                  className={cn(
                    'absolute top-4 right-4 z-10',
                    'w-10 h-10 rounded-full',
                    'bg-red-500/80 backdrop-blur-md border-2 border-white/30',
                    'flex items-center justify-center',
                    'opacity-0 group-hover:opacity-100 transition-opacity',
                    'hover:bg-red-600'
                  )}
                >
                  <Trash2 className="w-5 h-5 text-white" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
