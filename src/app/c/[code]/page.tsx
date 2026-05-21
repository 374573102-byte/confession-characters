'use client'

import { Suspense, useState, useEffect } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import Link from 'next/link'

const CHAR_EMOJI: Record<string, string> = {
  'character-1': '🐱', 'character-2': '🐰', 'character-3': '🐶',
  'character-4': '🦊', 'character-5': '🐼', 'character-6': '🦄',
}
const CHAR_NAME: Record<string, string> = {
  'character-1': '小猫咪', 'character-2': '小兔子', 'character-3': '小狗狗',
  'character-4': '小狐狸', 'character-5': '小熊猫', 'character-6': '小独角兽',
}

interface Confession {
  short_code: string
  sender_name: string
  sender_image: string
  recipient_name: string
  recipient_image: string
  title: string
  message: string
  status: string
  created_at: string
  music_url?: string
}

export default function ConfessionPageWrapper() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-4xl animate-heartbeat">💌</div>
      </div>
    }>
      <ConfessionPage />
    </Suspense>
  )
}

function ConfessionPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const isCreated = searchParams.get('created') === 'true'
  const code = params.code as string

  const [confession, setConfession] = useState<Confession | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showLetter, setShowLetter] = useState(false)
  const [response, setResponse] = useState<'accepted' | 'declined' | null>(null)

  useEffect(() => {
    if (!code) return
    fetch(`/api/confession/${code}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) {
          setError(data.error)
        } else {
          setConfession(data)
        }
      })
      .catch(() => setError('加载失败'))
      .finally(() => setLoading(false))
  }, [code])

  const handleRespond = async (type: 'accepted' | 'declined') => {
    setResponse(type)
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center animate-fade-in-up">
          <div className="text-6xl mb-4 animate-heartbeat">💌</div>
          <p className="text-text-light">正在加载你的惊喜...</p>
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center animate-fade-in-up">
          <div className="text-6xl mb-4">😢</div>
          <h2 className="text-xl font-bold mb-2">{error}</h2>
          <p className="text-text-light mb-4">链接可能已失效</p>
          <Link href="/" className="text-primary hover:underline">去看看表白小人</Link>
        </div>
      </main>
    )
  }

  if (!confession) return null

  const senderEmoji = CHAR_EMOJI[confession.sender_image] || '🐱'
  const senderName = CHAR_NAME[confession.sender_image] || '小猫咪'
  const recipientEmoji = CHAR_EMOJI[confession.recipient_image] || '🐰'
  const recipientName = CHAR_NAME[confession.recipient_image] || '小兔子'

  // 创建成功页面（发送方看到）
  if (isCreated) {
    const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/c/${code}` : `/c/${code}`
    return (
      <main className="min-h-screen flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center space-y-6 animate-fade-in-up">
          <div className="text-7xl animate-heartbeat">🎉</div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            告白链接已生成！
          </h1>
          <div className="bg-bg-card rounded-2xl p-6 shadow-lg space-y-4">
            <p className="text-text-light">
              把下面的链接发给 {confession.recipient_name}，TA 就能看到你的心意啦 💕
            </p>
            <div className="bg-pink-50 rounded-xl p-3 break-all text-sm font-mono">
              {shareUrl}
            </div>
            <button
              onClick={() => {
                navigator.clipboard.writeText(shareUrl)
                alert('链接已复制！快去发给TA吧 💕')
              }}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-semibold shadow-md hover:shadow-lg transition-all"
            >
              📋 复制链接
            </button>
          </div>
          <Link href="/" className="block text-text-light hover:text-primary transition-colors text-sm">
            ← 再做一个
          </Link>
        </div>
      </main>
    )
  }

  // 如果已经回应
  if (response) {
    const isAccepted = response === 'accepted'
    return (
      <main className="min-h-screen flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center space-y-6 animate-fade-in-up">
          {isAccepted ? (
            <>
              <div className="text-8xl animate-heartbeat">💖</div>
              <h1 className="text-3xl font-bold text-primary">太好了！！</h1>
              <p className="text-lg text-text-light">
                {confession.sender_name} 知道了会超开心的！🎉
              </p>
              <div className="flex justify-center gap-3">
                {[senderEmoji, '💕', recipientEmoji].map((e, i) => (
                  <span key={i} className={`text-5xl ${i === 1 ? 'animate-heartbeat' : 'animate-float'}`}>{e}</span>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="text-8xl">🌸</div>
              <h1 className="text-3xl font-bold text-text">没关系~</h1>
              <p className="text-lg text-text-light">
                能被喜欢本身就是一件温暖的事。<br/>{confession.sender_name} 也会理解的 💪
              </p>
            </>
          )}
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="max-w-md w-full space-y-6">
        {/* 开场 — 悬念加载 */}
        {!showLetter && (
          <div className="text-center space-y-6 animate-fade-in-up">
            <div className="text-6xl animate-float">{senderEmoji}</div>
            <div>
              <p className="text-text-light mb-1">有人拜托我</p>
              <h1 className="text-2xl font-bold">给你带了个消息 💌</h1>
            </div>
            <button
              onClick={() => setShowLetter(true)}
              className="inline-block px-8 py-3 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-semibold text-lg shadow-lg hover:shadow-xl transition-all animate-fade-in-up animate-fade-in-up-delay-1"
            >
              打开看看 →
            </button>
          </div>
        )}

        {/* 情书展示 */}
        {showLetter && (
          <div className="space-y-6 animate-fade-in-up">
            {/* 双方形象同框 */}
            <div className="flex items-center justify-center gap-4">
              <div className="text-center">
                <div className="text-5xl animate-float">{senderEmoji}</div>
                <p className="text-sm text-text-light mt-1">{confession.sender_name}</p>
              </div>
              <div className="text-3xl text-primary animate-heartbeat">💕</div>
              <div className="text-center">
                <div className="text-5xl animate-float" style={{ animationDelay: '0.3s' }}>{recipientEmoji}</div>
                <p className="text-sm text-text-light mt-1">{confession.recipient_name}</p>
              </div>
            </div>

            {/* 情书卡片 */}
            <div className="bg-bg-card rounded-2xl p-6 shadow-lg border border-pink-100 space-y-4">
              <div className="text-center">
                <h2 className="text-xl font-bold text-primary">{confession.title}</h2>
                <p className="text-xs text-text-light mt-1">
                  致 {confession.recipient_name}
                </p>
              </div>
              <div className="border-t border-pink-100 pt-4">
                <p className="text-base leading-relaxed whitespace-pre-wrap">
                  {confession.message}
                </p>
              </div>
              <div className="text-right text-sm text-text-light border-t border-pink-100 pt-3">
                —— {confession.sender_name}
              </div>
            </div>

            {/* 回应按钮 */}
            <div className="text-center space-y-3 animate-fade-in-up animate-fade-in-up-delay-2">
              <p className="text-text-light">你的答案是？</p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => handleRespond('accepted')}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-semibold shadow-md hover:shadow-lg transition-all"
                >
                  💖 我愿意
                </button>
                <button
                  onClick={() => handleRespond('declined')}
                  className="px-6 py-2.5 rounded-xl border-2 border-gray-200 text-text-light font-semibold hover:bg-gray-50 transition-all"
                >
                  🌸 婉拒
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
