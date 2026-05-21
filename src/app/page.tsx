'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function HomePage() {
  const router = useRouter()
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || '兑换失败')
        return
      }

      // 跳转到编辑页
      router.push(`/create?code=${encodeURIComponent(code.trim().toUpperCase())}&plan=${data.plan_type}`)
    } catch {
      setError('网络错误，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-16">
      {/* 装饰 */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-10">
        <div className="absolute top-10 left-10 text-6xl animate-float">💕</div>
        <div className="absolute top-20 right-20 text-5xl animate-float" style={{ animationDelay: '0.5s' }}>❤️</div>
        <div className="absolute bottom-20 left-20 text-4xl animate-float" style={{ animationDelay: '1s' }}>💗</div>
        <div className="absolute bottom-10 right-10 text-6xl animate-float" style={{ animationDelay: '1.5s' }}>🌸</div>
      </div>

      {/* 主内容 */}
      <div className="relative z-10 max-w-md w-full text-center space-y-8">
        {/* Logo / 标题 */}
        <div className="space-y-4 animate-fade-in-up">
          <div className="text-8xl animate-heartbeat">💌</div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            表白小人
          </h1>
          <p className="text-text-light text-lg leading-relaxed">
            用最可爱的方式，说最真心的话
          </p>
        </div>

        {/* 兑换码输入 */}
        <div className="animate-fade-in-up animate-fade-in-up-delay-1">
          <form onSubmit={handleRedeem} className="bg-bg-card rounded-2xl shadow-lg p-6 space-y-4">
            <div className="text-left">
              <label className="block text-sm font-medium text-text-light mb-1.5">
                输入兑换码，开始创作
              </label>
              <input
                type="text"
                value={code}
                onChange={e => { setCode(e.target.value.toUpperCase()); setError('') }}
                placeholder="输入兑换码（如 LOVE-XXXX-XXXX）"
                className="w-full px-4 py-3 rounded-xl border-2 border-pink-200 focus:border-primary focus:outline-none transition-colors text-center tracking-widest text-lg uppercase"
                maxLength={30}
                autoComplete="off"
              />
              {error && (
                <p className="mt-2 text-sm text-red-500">{error}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !code.trim()}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-semibold text-lg shadow-md hover:shadow-lg hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? '验证中...' : '💖 开始告白'}
            </button>
          </form>
        </div>

        {/* 三步介绍 */}
        <div className="grid grid-cols-3 gap-3 animate-fade-in-up animate-fade-in-up-delay-2">
          {[
            { icon: '🎨', text: '选形象' },
            { icon: '✍️', text: '写情书' },
            { icon: '🔗', text: '发TA看' },
          ].map((step, i) => (
            <div key={i} className="bg-bg-card rounded-xl p-3 shadow-sm">
              <div className="text-3xl mb-1">{step.icon}</div>
              <div className="text-xs text-text-light">{step.text}</div>
            </div>
          ))}
        </div>

        {/* 底部说明 */}
        <p className="text-xs text-text-light/60 animate-fade-in-up animate-fade-in-up-delay-3">
          还没有兑换码？关注小红书获取 💕
        </p>
      </div>
    </main>
  )
}
