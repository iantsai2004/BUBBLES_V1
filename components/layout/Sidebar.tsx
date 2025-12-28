/**
 * Sidebar - 左側導航欄
 * 包含 INPland 品牌標識和導航選項
 */

'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Video, Save, Users, User, Menu } from 'lucide-react'
import { cn } from '@/lib/utils'

const navigationItems = [
  { href: '/feed', icon: Video, label: 'video' },
  { href: '/save', icon: Save, label: 'save' },
  { href: '/group', icon: Users, label: 'group' },
  { href: '/profile', icon: User, label: 'profile' },
]

export function Sidebar() {
  const pathname = usePathname()
  const [logoError, setLogoError] = useState(false)

  return (
    <div className="fixed left-0 top-0 h-screen w-20 bg-gradient-to-b from-bubble-blue to-bubble-purple rounded-r-3xl flex flex-col items-center py-6 z-50">
      {/* INPland 品牌 Logo */}
      <div className="mb-8 flex flex-col items-center">
        <div className="relative w-14 h-14 flex items-center justify-center mb-3">
          {/* 使用圖片作為 Logo，如果圖片不存在則使用備用 SVG */}
          {!logoError ? (
            <img
              src="/inpland-logo.png"
              alt="INPland Logo"
              className="w-full h-full object-contain"
              onError={() => {
                setLogoError(true)
              }}
            />
          ) : (
            <svg
              width="56"
              height="56"
              viewBox="0 0 56 56"
              className="w-full h-full"
            >
              <circle cx="28" cy="28" r="12" fill="#1e3a8a" />
              <ellipse
                cx="28"
                cy="28"
                rx="20"
                ry="14"
                fill="none"
                stroke="#1e3a8a"
                strokeWidth="1.5"
                transform="rotate(-25 28 28)"
              />
              <circle cx="42" cy="18" r="2" fill="white" />
              <path
                d="M 20 40 L 12 50"
                stroke="#1e3a8a"
                strokeWidth="1.5"
                fill="none"
              />
              <circle cx="12" cy="50" r="1.5" fill="#1e3a8a" />
              <path
                d="M 36 40 L 40 44 L 44 44 L 46 50"
                stroke="#1e3a8a"
                strokeWidth="1.5"
                fill="none"
              />
              <circle cx="46" cy="50" r="1.5" fill="#1e3a8a" />
            </svg>
          )}
        </div>
        <p className="text-white text-xs font-bold text-center leading-tight">
          <span className="uppercase">INP</span>
          <span className="capitalize">land</span>
        </p>
      </div>

      {/* 選單圖示 */}
      <button className="mb-6 w-10 h-10 flex items-center justify-center text-white hover:bg-white/20 rounded-lg transition-colors">
        <Menu className="w-5 h-5" />
      </button>

      {/* 導航項目 */}
      <nav className="flex-1 flex flex-col gap-6 items-center">
        {navigationItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href || pathname?.startsWith(item.href)

          return (
            <div key={item.href} className="flex flex-col items-center gap-2">
              <Link
                href={item.href}
                className={cn(
                  'w-12 h-12 rounded-full flex items-center justify-center transition-all',
                  isActive
                    ? 'bg-white/30 backdrop-blur-sm shadow-lg scale-110'
                    : 'bg-white/10 hover:bg-white/20'
                )}
              >
                <Icon className="w-5 h-5 text-white" />
              </Link>
              <span className={cn(
                'text-white text-xs',
                isActive && 'font-semibold'
              )}>
                {item.label}
              </span>
            </div>
          )
        })}
      </nav>
    </div>
  )
}
