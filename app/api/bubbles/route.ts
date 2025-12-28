/**
 * Bubbles API 路由
 * 提供獲取泡泡資料的 API 端點
 */

import { NextResponse } from 'next/server'
import { getAllBubbles, getBubbleById } from '@/lib/db/mockData'

// 此路由需動態處理查詢參數，強制動態以避免靜態化錯誤
export const dynamic = 'force-dynamic'

// GET /api/bubbles - 獲取所有泡泡
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (id) {
      // 獲取單個泡泡
      const bubble = getBubbleById(id)
      if (!bubble) {
        return NextResponse.json(
          { error: 'Bubble not found' },
          { status: 404 }
        )
      }
      return NextResponse.json(bubble)
    }

    // 獲取所有泡泡
    const bubbles = getAllBubbles()
    return NextResponse.json(bubbles)
  } catch (error) {
    console.error('Error fetching bubbles:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
