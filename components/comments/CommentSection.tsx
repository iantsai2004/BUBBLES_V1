/**
 * CommentSection - 評論區組件
 */

'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Send } from 'lucide-react'
import type { Comment } from '@/types'
import { cn } from '@/lib/utils'

interface CommentSectionProps {
  comments: Comment[]
  onAddComment: (content: string, parentId?: string) => void
  className?: string
}

export function CommentSection({ comments, onAddComment, className }: CommentSectionProps) {
  const [newComment, setNewComment] = useState('')
  const [replyingTo, setReplyingTo] = useState<string | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (newComment.trim()) {
      onAddComment(newComment, replyingTo || undefined)
      setNewComment('')
      setReplyingTo(null)
    }
  }

  const renderComment = (comment: Comment, depth = 0) => {
    return (
      <motion.div
        key={comment.id}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn('mb-4', depth > 0 && 'ml-8')}
      >
        <div className="flex gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-bubble-blue to-bubble-purple flex items-center justify-center flex-shrink-0">
            {comment.userAvatar ? (
              <img
                src={comment.userAvatar}
                alt={comment.userName}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <span className="text-white text-sm font-semibold">
                {comment.userName.charAt(0)}
              </span>
            )}
          </div>
          <div className="flex-1">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-3 border border-white/20">
              <p className="text-white font-semibold text-sm mb-1">{comment.userName}</p>
              <p className="text-white/80 text-sm">{comment.content}</p>
            </div>
            <div className="flex items-center gap-4 mt-2 ml-2">
              <button
                onClick={() => setReplyingTo(comment.id)}
                className="text-white/60 text-xs hover:text-white transition-colors"
              >
                回覆
              </button>
              <span className="text-white/40 text-xs">
                {new Date(comment.createdAt).toLocaleDateString('zh-TW')}
              </span>
            </div>
            {replyingTo === comment.id && (
              <form onSubmit={handleSubmit} className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="輸入回覆..."
                  className="flex-1 px-3 py-2 rounded-lg bg-white/10 backdrop-blur-sm border border-white/20 text-white placeholder-white/50 text-sm"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-bubble-blue text-white hover:bg-bubble-purple transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            )}
            {comment.replies && comment.replies.length > 0 && (
              <div className="mt-2">
                {comment.replies.map((reply) => renderComment(reply, depth + 1))}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    )
  }

  return (
    <div className={cn('space-y-4', className)}>
      <h3 className="text-white font-semibold text-lg mb-4">評論</h3>
      
      {/* 評論列表 */}
      <div className="space-y-4 max-h-96 overflow-y-auto">
        {comments.length === 0 ? (
          <p className="text-white/60 text-sm">尚無評論</p>
        ) : (
          comments.map((comment) => renderComment(comment))
        )}
      </div>

      {/* 新增評論表單 */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="輸入評論..."
          className="flex-1 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white placeholder-white/50"
        />
        <button
          type="submit"
          className="px-6 py-2 rounded-full bg-gradient-to-r from-bubble-blue to-bubble-purple text-white hover:shadow-lg transition-all"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  )
}
