/**
 * Comments API 路由
 * 處理泡泡的評論相關操作
 */

import { NextResponse } from 'next/server'
import { getBubbleComments, addComment } from '@/lib/db/mockData'
import type { Comment } from '@/types'

// GET /api/bubbles/[id]/comments - 獲取泡泡的評論
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const comments = getBubbleComments(params.id)
    return NextResponse.json(comments)
  } catch (error) {
    console.error('Error fetching comments:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/bubbles/[id]/comments - 添加評論
export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { userId, userName, userAvatar, content, parentId } = body

    const newComment = addComment(params.id, {
      userId,
      userName,
      userAvatar,
      content,
      parentId,
    })

    return NextResponse.json(newComment, { status: 201 })
  } catch (error) {
    console.error('Error adding comment:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
