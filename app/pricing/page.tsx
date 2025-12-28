/**
 * Pricing 頁面 - 變現頁面
 * 
 * 功能：
 * 1. 顯示兩種方案：一般會員 (199/月) 與高階會員 (449/月)
 * 2. 一般會員：邊框使用普通霓虹效果
 * 3. 高階會員：邊框使用金屬光澤，標記「Creator Tool Enabled」
 * 4. 包含切換開關 (Monthly/Yearly) 以及詳細的功能對照表
 * 5. 高階方案懸停時顯示「呼吸光」效果
 */

'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Sparkles, Zap, ArrowLeft } from 'lucide-react'
import type { PricingPlan } from '@/types'
import { cn } from '@/lib/utils'
import Link from 'next/link'

const pricingPlans: PricingPlan[] = [
  {
    id: 'free',
    name: '一般會員',
    price: 199,
    priceYearly: 1990, // 約 165.8/月
    description: '適合想要開始探索的用戶',
    features: [
      '無限泡泡瀏覽',
      '基礎互動功能（吹/切/戳）',
      '3 個里程碑追蹤',
      '基礎社群功能',
      '標準支援',
    ],
    membershipType: 'free',
  },
  {
    id: 'premium',
    name: '高階會員',
    price: 449,
    priceYearly: 4490, // 約 374/月
    description: '適合創作者與深度使用者',
    features: [
      '所有一般會員功能',
      '無限里程碑追蹤',
      'Creator Tool Enabled',
      '專業帶團模板（5 組）',
      '優先社群支援',
      '進階分析報表',
      '自訂標籤與主題',
    ],
    highlight: true,
    membershipType: 'premium',
    creatorToolsEnabled: true,
  },
]

export default function PricingPage() {
  const [isYearly, setIsYearly] = useState(false)
  const [hoveredPlan, setHoveredPlan] = useState<string | null>(null)

  return (
    <div className="min-h-screen p-4 md:p-8">
      {/* 導航 */}
      <nav className="mb-8">
        <Link
          href="/feed"
          className="inline-flex items-center gap-2 text-white/80 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          返回 Feed
        </Link>
      </nav>

      <div className="max-w-6xl mx-auto">
        {/* 標題 */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4 drop-shadow-2xl">
            選擇你的方案
          </h1>
          <p className="text-xl text-white/80 mb-8">
            將動機轉化為行動，從今天開始
          </p>

          {/* 切換開關 */}
          <div className="flex items-center justify-center gap-4 mb-8">
            <span className={cn('text-white', !isYearly && 'font-semibold')}>
              月付
            </span>
            <button
              onClick={() => setIsYearly(!isYearly)}
              className={cn(
                'relative w-16 h-8 rounded-full transition-colors',
                isYearly ? 'bg-bubble-purple' : 'bg-white/20'
              )}
            >
              <motion.div
                className="absolute top-1 left-1 w-6 h-6 bg-white rounded-full shadow-lg"
                animate={{ x: isYearly ? 32 : 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              />
            </button>
            <span className={cn('text-white', isYearly && 'font-semibold')}>
              年付
              <span className="ml-2 text-sm text-bubble-pink">
                (省 20%)
              </span>
            </span>
          </div>
        </div>

        {/* 方案卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {pricingPlans.map((plan) => {
            const isHighlight = plan.highlight
            const isHovered = hoveredPlan === plan.id
            const displayPrice = isYearly
              ? plan.priceYearly || plan.price * 12
              : plan.price

            return (
              <motion.div
                key={plan.id}
                onMouseEnter={() => setHoveredPlan(plan.id)}
                onMouseLeave={() => setHoveredPlan(null)}
                className={cn(
                  'relative p-8 rounded-3xl',
                  'backdrop-blur-xl border-2',
                  isHighlight
                    ? 'bg-gradient-to-br from-bubble-purple/30 to-bubble-pink/30 border-white/40'
                    : 'bg-white/10 border-white/20',
                  'transition-all duration-300',
                  isHovered && isHighlight && 'shadow-2xl scale-105'
                )}
                style={{
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)',
                }}
                animate={
                  isHovered && isHighlight
                    ? {
                        boxShadow: [
                          '0 0 20px rgba(139, 92, 246, 0.5)',
                          '0 0 40px rgba(236, 72, 153, 0.5)',
                          '0 0 20px rgba(139, 92, 246, 0.5)',
                        ],
                      }
                    : {}
                }
                transition={{
                  duration: 3,
                  repeat: isHovered && isHighlight ? Infinity : 0,
                  ease: 'easeInOut',
                }}
              >
                {/* 高階會員呼吸光效果 */}
                {isHighlight && isHovered && (
                  <motion.div
                    className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-bubble-blue via-bubble-pink to-bubble-purple opacity-50 blur-xl -z-10"
                    animate={{
                      opacity: [0.3, 0.6, 0.3],
                      scale: [1, 1.05, 1],
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                )}

                {/* 金屬光澤邊框（高階會員） */}
                {isHighlight && (
                  <motion.div
                    className="absolute -inset-0.5 rounded-3xl bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-500 opacity-0 blur-sm"
                    animate={
                      isHovered
                        ? {
                            opacity: [0, 0.5, 0],
                          }
                        : {}
                    }
                    transition={{
                      duration: 2,
                      repeat: isHovered ? Infinity : 0,
                      ease: 'easeInOut',
                    }}
                    style={{ zIndex: -1 }}
                  />
                )}

                {/* Creator Tool 標記 */}
                {plan.creatorToolsEnabled && (
                  <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-gradient-to-r from-bubble-blue to-bubble-purple text-white text-xs font-semibold flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    Creator Tool Enabled
                  </div>
                )}

                {/* 內容 */}
                <div className="relative z-10">
                  <h3 className="text-2xl font-bold text-white mb-2">
                    {plan.name}
                  </h3>
                  <p className="text-white/60 text-sm mb-6">
                    {plan.description}
                  </p>

                  {/* 價格 */}
                  <div className="mb-6">
                    <div className="flex items-baseline gap-2">
                      <span className="text-5xl font-bold text-white">
                        NT$ {displayPrice}
                      </span>
                      <span className="text-white/60">
                        / {isYearly ? '年' : '月'}
                      </span>
                    </div>
                    {isYearly && plan.priceYearly && (
                      <p className="text-sm text-white/60 mt-1">
                        平均每月 NT$ {Math.round(plan.priceYearly / 12)}
                      </p>
                    )}
                  </div>

                  {/* 功能列表 */}
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-2 text-white/80"
                      >
                        <Check className="w-5 h-5 text-bubble-blue flex-shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {/* 訂閱按鈕 */}
                  <button
                    className={cn(
                      'w-full py-4 rounded-xl font-semibold transition-all duration-200',
                      isHighlight
                        ? 'bg-gradient-to-r from-bubble-blue to-bubble-purple text-white hover:shadow-lg hover:scale-105'
                        : 'bg-white/20 text-white border border-white/30 hover:bg-white/30'
                    )}
                  >
                    開始使用
                  </button>

                  {/* 高階會員懸停提示 */}
                  {isHighlight && isHovered && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 p-3 rounded-lg bg-white/10 backdrop-blur-sm border border-white/20"
                    >
                      <p className="text-sm text-white/80 flex items-center gap-2">
                        <Zap className="w-4 h-4 text-bubble-pink" />
                        現在升級，可立即解鎖 5 組專業帶團模板
                      </p>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* 功能對照表 */}
        <div className="mt-16 p-8 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20">
          <h2 className="text-3xl font-bold text-white mb-8 text-center">
            功能對照表
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-white">
              <thead>
                <tr className="border-b border-white/20">
                  <th className="text-left py-4 px-4">功能</th>
                  <th className="text-center py-4 px-4">一般會員</th>
                  <th className="text-center py-4 px-4">高階會員</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-white/10">
                  <td className="py-4 px-4">泡泡瀏覽</td>
                  <td className="text-center py-4 px-4">✓</td>
                  <td className="text-center py-4 px-4">✓</td>
                </tr>
                <tr className="border-b border-white/10">
                  <td className="py-4 px-4">里程碑數量</td>
                  <td className="text-center py-4 px-4">3 個</td>
                  <td className="text-center py-4 px-4">無限</td>
                </tr>
                <tr className="border-b border-white/10">
                  <td className="py-4 px-4">Creator Tools</td>
                  <td className="text-center py-4 px-4">-</td>
                  <td className="text-center py-4 px-4">✓</td>
                </tr>
                <tr className="border-b border-white/10">
                  <td className="py-4 px-4">專業模板</td>
                  <td className="text-center py-4 px-4">-</td>
                  <td className="text-center py-4 px-4">5 組</td>
                </tr>
                <tr>
                  <td className="py-4 px-4">優先支援</td>
                  <td className="text-center py-4 px-4">-</td>
                  <td className="text-center py-4 px-4">✓</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
