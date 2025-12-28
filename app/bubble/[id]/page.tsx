/**
 * Bubble 詳情頁 - 點選收藏的泡泡後顯示
 * 
 * 功能：
 * 1. 顯示影片詳情
 * 2. 顯示評論
 * 3. 顯示推薦群組標籤
 * 4. 顯示推薦影片標籤
 */

'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Sidebar } from '@/components/layout/Sidebar'
import { VideoBubble } from '@/components/ui/VideoBubble'
import { CommentSection } from '@/components/comments/CommentSection'
import { Users, Video, ArrowLeft } from 'lucide-react'
import type { Bubble, Group } from '@/types'
import { cn } from '@/lib/utils'
import { getAllGroups } from '@/lib/db/mockData'

type TabType = 'comments' | 'recommend-groups' | 'recommend-videos'

export default function BubbleDetailPage() {
  const params = useParams()
  const router = useRouter()
  const bubbleId = params.id as string

  const [bubble, setBubble] = useState<Bubble | null>(null)
  const [recommendedGroups, setRecommendedGroups] = useState<Group[]>([])
  const [recommendedBubbles, setRecommendedBubbles] = useState<Bubble[]>([])
  const [activeTab, setActiveTab] = useState<TabType>('comments')
  const [loading, setLoading] = useState(true)

  // 獲取泡泡詳情
  useEffect(() => {
    async function fetchBubble() {
      try {
        const response = await fetch(`/api/bubbles?id=${bubbleId}`)
        if (response.ok) {
          const data: Bubble = await response.json()
          setBubble(data)
          
          // 根據泡泡的標籤推薦相關群組
          const allGroups = getAllGroups()
          const relatedGroups = allGroups.filter(group =>
            group.tags.some(tag => data.tags.some(bubbleTag => bubbleTag.id === tag.id))
          )
          setRecommendedGroups(relatedGroups.slice(0, 4))
          
          // 獲取推薦影片
          const bubblesResponse = await fetch('/api/bubbles')
          if (bubblesResponse.ok) {
            const allBubbles: Bubble[] = await bubblesResponse.json()
            const relatedBubbles = allBubbles
              .filter((b: Bubble) => b.id !== bubbleId)
              .filter((b: Bubble) =>
                b.tags.some(tag => data.tags.some(bubbleTag => bubbleTag.id === tag.id))
              )
            setRecommendedBubbles(relatedBubbles.slice(0, 6))
          }
        }
      } catch (error) {
        console.error('Error fetching bubble:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchBubble()
  }, [bubbleId])

  const handleAddComment = async (content: string, parentId?: string) => {
    if (!bubble) return

    try {
      const response = await fetch(`/api/bubbles/${bubble.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'current-user',
          userName: 'Current User',
          content,
          parentId,
        }),
      })
      const newComment = await response.json()
      
      // 更新泡泡的評論列表
      setBubble({
        ...bubble,
        comments: [...(bubble.comments || []), newComment],
      })
    } catch (error) {
      console.error('Error adding comment:', error)
    }
  }

  const tabs: { id: TabType; label: string; icon: any }[] = [
    { id: 'comments', label: '評論', icon: null },
    { id: 'recommend-groups', label: '推薦群組', icon: Users },
    { id: 'recommend-videos', label: '推薦影片', icon: Video },
  ]

  if (loading) {
    return (
      <div className="min-h-screen flex">
        <Sidebar />
        <div className="flex-1 ml-20 p-8 flex items-center justify-center">
          <div className="text-white">載入中...</div>
        </div>
      </div>
    )
  }

  if (!bubble) {
    return (
      <div className="min-h-screen flex">
        <Sidebar />
        <div className="flex-1 ml-20 p-8 flex items-center justify-center">
          <div className="text-white">找不到此泡泡</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex">
      <Sidebar />

      <div className="flex-1 ml-20 p-8">
        {/* 返回按鈕 */}
        <button
          onClick={() => router.back()}
          className="mb-6 flex items-center gap-2 text-white/60 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>返回</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 左側：影片泡泡 */}
          <div className="lg:col-span-2 space-y-6">
            <VideoBubble
              bubble={bubble}
              onInteraction={() => {}}
              onPokeComplete={() => {}}
            />

            {/* 標籤切換 */}
            <div className="flex gap-4 border-b border-white/10 pb-4">
              {tabs.map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      'px-6 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2',
                      activeTab === tab.id
                        ? 'bg-white/20 backdrop-blur-sm border border-white/30 text-white'
                        : 'bg-white/10 backdrop-blur-sm border border-white/10 text-white/60 hover:text-white hover:bg-white/15'
                    )}
                  >
                    {Icon && <Icon className="w-4 h-4" />}
                    {tab.label}
                  </button>
                )
              })}
            </div>

            {/* 內容區域 */}
            <div className="space-y-6">
              {activeTab === 'comments' && (
                <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-6 border border-white/20">
                  <CommentSection
                    comments={bubble.comments || []}
                    onAddComment={handleAddComment}
                  />
                </div>
              )}

              {activeTab === 'recommend-groups' && (
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-white mb-4">推薦群組</h3>
                  {recommendedGroups.length === 0 ? (
                    <p className="text-white/60">暫無推薦群組</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {recommendedGroups.map((group) => (
                        <div
                          key={group.id}
                          className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-colors cursor-pointer"
                          onClick={() => router.push(`/group`)}
                        >
                          <div className="flex items-center gap-3 mb-3">
                            {group.avatar ? (
                              <img
                                src={group.avatar}
                                alt={group.name}
                                className="w-12 h-12 rounded-full"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-bubble-blue to-bubble-purple flex items-center justify-center">
                                <Users className="w-6 h-6 text-white" />
                              </div>
                            )}
                            <div>
                              <h4 className="text-white font-semibold">{group.name}</h4>
                              <p className="text-white/60 text-sm">{group.memberCount} 位成員</p>
                            </div>
                          </div>
                          <p className="text-white/80 text-sm line-clamp-2">{group.description}</p>
                          <div className="flex flex-wrap gap-2 mt-3">
                            {group.tags.slice(0, 2).map((tag) => (
                              <span
                                key={tag.id}
                                className={cn(
                                  'px-2 py-1 rounded-full text-xs',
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
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'recommend-videos' && (
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-white mb-4">推薦影片</h3>
                  {recommendedBubbles.length === 0 ? (
                    <p className="text-white/60">暫無推薦影片</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {recommendedBubbles.map((recBubble) => (
                        <div
                          key={recBubble.id}
                          className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-colors cursor-pointer"
                          onClick={() => router.push(`/bubble/${recBubble.id}`)}
                        >
                          {recBubble.video?.thumbnail && (
                            <img
                              src={recBubble.video.thumbnail}
                              alt={recBubble.title}
                              className="w-full h-32 object-cover rounded-xl mb-3"
                            />
                          )}
                          <h4 className="text-white font-semibold mb-2 line-clamp-2">{recBubble.title}</h4>
                          <p className="text-white/60 text-sm line-clamp-2 mb-3">{recBubble.description}</p>
                          <div className="flex flex-wrap gap-2">
                            {recBubble.tags.slice(0, 2).map((tag) => (
                              <span
                                key={tag.id}
                                className={cn(
                                  'px-2 py-1 rounded-full text-xs',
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
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 右側：泡泡資訊 */}
          <div className="space-y-6">
            <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-6 border border-white/20">
              <h3 className="text-xl font-bold text-white mb-4">影片資訊</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-white/60 text-sm mb-1">標題</p>
                  <p className="text-white font-medium">{bubble.title}</p>
                </div>
                {bubble.description && (
                  <div>
                    <p className="text-white/60 text-sm mb-1">描述</p>
                    <p className="text-white/80 text-sm">{bubble.description}</p>
                  </div>
                )}
                <div>
                  <p className="text-white/60 text-sm mb-2">標籤</p>
                  <div className="flex flex-wrap gap-2">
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
                </div>
                {bubble.socialStats && (
                  <div>
                    <p className="text-white/60 text-sm mb-2">互動統計</p>
                    <div className="flex gap-4 text-white/80 text-sm">
                      <span>👍 {bubble.socialStats.likes}</span>
                      <span>💬 {bubble.socialStats.comments}</span>
                      <span>📤 {bubble.socialStats.shares}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

