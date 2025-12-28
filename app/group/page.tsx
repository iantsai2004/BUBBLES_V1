/**
 * Group 頁面 - 群組/社群
 * 顯示已加入的群組和可加入的群組
 */

'use client'

import { useState, useEffect } from 'react'
import { Sidebar } from '@/components/layout/Sidebar'
import { Users, UserPlus } from 'lucide-react'
import type { Group } from '@/types'
import { getAllGroups, getJoinedGroups } from '@/lib/db/mockData'
import { cn } from '@/lib/utils'

export default function GroupPage() {
  const [allGroups, setAllGroups] = useState<Group[]>([])
  const [joinedGroups, setJoinedGroups] = useState<Group[]>([])
  const [activeTab, setActiveTab] = useState<'joined' | 'all'>('joined')

  useEffect(() => {
    setAllGroups(getAllGroups())
    setJoinedGroups(getJoinedGroups())
  }, [])

  const handleJoinGroup = (groupId: string) => {
    setAllGroups((prev) =>
      prev.map((group) =>
        group.id === groupId ? { ...group, isJoined: true } : group
      )
    )
    const group = allGroups.find((g) => g.id === groupId)
    if (group) {
      setJoinedGroups((prev) => [...prev, { ...group, isJoined: true }])
    }
  }

  const displayGroups = activeTab === 'joined' ? joinedGroups : allGroups

  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <div className="flex-1 ml-20 p-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold text-white mb-8 drop-shadow-lg">
            社群
          </h1>

          {/* 標籤切換 */}
          <div className="flex gap-4 mb-8">
            <button
              onClick={() => setActiveTab('joined')}
              className={cn(
                'px-6 py-2 rounded-full text-sm font-medium transition-all',
                activeTab === 'joined'
                  ? 'bg-white/20 backdrop-blur-sm border border-white/30 text-white'
                  : 'bg-white/10 backdrop-blur-sm border border-white/10 text-white/60 hover:text-white hover:bg-white/15'
              )}
            >
              已加入 ({joinedGroups.length})
            </button>
            <button
              onClick={() => setActiveTab('all')}
              className={cn(
                'px-6 py-2 rounded-full text-sm font-medium transition-all',
                activeTab === 'all'
                  ? 'bg-white/20 backdrop-blur-sm border border-white/30 text-white'
                  : 'bg-white/10 backdrop-blur-sm border border-white/10 text-white/60 hover:text-white hover:bg-white/15'
              )}
            >
              所有群組 ({allGroups.length})
            </button>
          </div>

          {/* 群組列表 */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayGroups.map((group) => (
              <div
                key={group.id}
                className="bg-white/10 backdrop-blur-xl rounded-3xl p-6 border border-white/20 hover:bg-white/15 transition-all"
              >
                {/* 群組頭像 */}
                <div className="flex items-center gap-4 mb-4">
                  {group.avatar ? (
                    <img
                      src={group.avatar}
                      alt={group.name}
                      className="w-16 h-16 rounded-full"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-bubble-blue to-bubble-purple flex items-center justify-center">
                      <Users className="w-8 h-8 text-white" />
                    </div>
                  )}
                  <div>
                    <h3 className="text-white font-semibold text-lg mb-1">
                      {group.name}
                    </h3>
                    <p className="text-white/60 text-sm flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      {group.memberCount} 位成員
                    </p>
                  </div>
                </div>

                {/* 描述 */}
                <p className="text-white/80 text-sm mb-4 line-clamp-2">
                  {group.description}
                </p>

                {/* 標籤 */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {group.tags.map((tag) => (
                    <span
                      key={tag.id}
                      className={cn(
                        'px-2 py-1 rounded-full text-xs',
                        tag.color === 'blue' && 'bg-bubble-blue/20 text-blue-100',
                        tag.color === 'pink' && 'bg-bubble-pink/20 text-pink-100',
                        tag.color === 'purple' && 'bg-bubble-purple/20 text-purple-100'
                      )}
                    >
                      #{tag.name}
                    </span>
                  ))}
                </div>

                {/* 加入按鈕 */}
                {group.isJoined ? (
                  <div className="px-4 py-2 rounded-full bg-green-500/20 text-green-300 text-sm text-center border border-green-500/30">
                    已加入
                  </div>
                ) : (
                  <button
                    onClick={() => handleJoinGroup(group.id)}
                    className="w-full px-4 py-2 rounded-full bg-gradient-to-r from-bubble-blue to-bubble-purple text-white hover:shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    <UserPlus className="w-4 h-4" />
                    加入群組
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}