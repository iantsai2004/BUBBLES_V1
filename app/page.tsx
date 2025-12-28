import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-gradient-to-br from-purple-900 via-blue-900 to-pink-900">
      <div className="text-center space-y-8 max-w-2xl">
        <h1 className="text-6xl font-bold text-white drop-shadow-2xl mb-4">
          Bubbles
        </h1>
        <p className="text-xl text-white/80 mb-12">
          MAP 動機轉行動平台
        </p>
        
        <div className="flex gap-4 justify-center">
          <Link
            href="/feed"
            className="px-8 py-4 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 text-white font-semibold hover:bg-white/30 transition-all duration-200 flex items-center gap-2"
          >
            開始探索
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            href="/pricing"
            className="px-8 py-4 rounded-xl bg-gradient-to-r from-bubble-blue to-bubble-purple text-white font-semibold hover:shadow-lg transition-all duration-200"
          >
            查看方案
          </Link>
        </div>
      </div>
    </div>
  )
}
