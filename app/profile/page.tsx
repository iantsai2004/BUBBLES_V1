/**
 * Profile 頁面 - 個人資料頁面
 */

'use client'

import { Sidebar } from '@/components/layout/Sidebar'
import { Award, Briefcase, GraduationCap } from 'lucide-react'

export default function ProfilePage() {
  return (
    <div className="min-h-screen flex">
      <Sidebar />
      
      <div className="flex-1 ml-20 p-8">
        <div className="max-w-4xl mx-auto">
          {/* 個人資料卡片 */}
          <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20 mb-8">
            <div className="flex items-center justify-between mb-6">
              <button className="px-6 py-2 rounded-full bg-white/20 text-white hover:bg-white/30 transition-colors">
                Follow
              </button>
              <button className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                </svg>
              </button>
            </div>

            {/* 大頭照 */}
            <div className="flex justify-center mb-6">
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-bubble-blue to-bubble-purple p-1">
                <div className="w-full h-full rounded-full bg-gray-200 flex items-center justify-center">
                  <span className="text-4xl text-gray-600">👤</span>
                </div>
              </div>
            </div>

            {/* 成就標章 */}
            <div className="flex justify-center gap-4 mb-6">
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center mb-2">
                  <Briefcase className="w-8 h-8 text-white" />
                </div>
                <p className="text-white text-xs">RESEARCH INTERN</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center mb-2">
                  <Award className="w-8 h-8 text-white" />
                </div>
                <p className="text-white text-xs">ACADEMIC AWARD</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center mb-2">
                  <GraduationCap className="w-8 h-8 text-white" />
                </div>
                <p className="text-white text-xs">PROJECT LEAD</p>
              </div>
            </div>

            {/* 名言 */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20 mb-6">
              <p className="text-white text-2xl font-serif text-center mb-2">
                &ldquo;THE ONLY WAY TO DO GREAT WORK IS LOVE WHAT YOU DO&rdquo;
              </p>
              <div className="flex justify-center gap-2">
                <span className="text-white/60 text-sm">#DreamBig</span>
                <span className="text-white/60 text-sm">#ScienceLife</span>
                <span className="text-white/60 text-sm">#Passion</span>
              </div>
            </div>

            {/* 姓名與職稱 */}
            <div className="text-center">
              <h1 className="text-4xl font-bold text-white mb-2 font-serif">
                Chen Li, Ph.D.
              </h1>
              <p className="text-white/80 text-lg">
                Innovator | Scientist | Explorer
              </p>
            </div>
          </div>

          {/* 新增按鈕 */}
          <div className="flex justify-end">
            <button className="w-16 h-16 rounded-full bg-gradient-to-r from-bubble-blue to-bubble-purple flex items-center justify-center text-white text-2xl shadow-lg hover:shadow-xl transition-all">
              +
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
