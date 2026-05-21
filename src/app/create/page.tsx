'use client'

import { Suspense, useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

// 临时角色形象占位（等MJ出图后替换）
const CHARACTERS = [
  { id: 'character-1', emoji: '🐱', name: '小猫咪', desc: '软萌可爱' },
  { id: 'character-2', emoji: '🐰', name: '小兔子', desc: '温柔乖巧' },
  { id: 'character-3', emoji: '🐶', name: '小狗狗', desc: '活力满满' },
  { id: 'character-4', emoji: '🦊', name: '小狐狸', desc: '机灵俏皮' },
  { id: 'character-5', emoji: '🐼', name: '小熊猫', desc: '憨厚呆萌' },
  { id: 'character-6', emoji: '🦄', name: '小独角兽', desc: '梦幻浪漫' },
]

export default function CreatePageWrapper() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-4xl animate-heartbeat">💌</div>
      </div>
    }>
      <CreatePage />
    </Suspense>
  )
}

function CreatePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const code = searchParams.get('code') || ''
  const plan = searchParams.get('plan') || 'basic'

  const [step, setStep] = useState(1)
  const [saving, setSaving] = useState(false)

  // 发送方信息
  const [senderName, setSenderName] = useState('')
  const [senderChar, setSenderChar] = useState('character-1')

  // 接收方信息
  const [recipientName, setRecipientName] = useState('')
  const [recipientChar, setRecipientChar] = useState('character-1')

  // 情书内容
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!code) {
      router.push('/')
    }
  }, [code, router])

  const handleSubmit = async () => {
    if (!senderName || !recipientName || !title || !message) return

    setSaving(true)
    try {
      const res = await fetch('/api/create-confession', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          sender_name: senderName,
          sender_image: senderChar,
          recipient_name: recipientName,
          recipient_image: recipientChar,
          title,
          message,
        }),
      })
      const data = await res.json()

      if (!res.ok) {
        alert(data.error || '创建失败')
        return
      }

      // 跳转到结果页
      router.push(`/c/${data.short_code}?created=true`)
    } catch {
      alert('网络错误，请重试')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="min-h-screen px-4 py-8 max-w-lg mx-auto">
      {/* 顶部导航 */}
      <div className="flex items-center justify-between mb-8">
        <Link href="/" className="text-text-light hover:text-primary transition-colors">
          ← 返回
        </Link>
        <div className="flex items-center gap-2">
          {[1, 2, 3].map(s => (
            <div
              key={s}
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                s <= step ? 'bg-primary text-white' : 'bg-gray-200 text-gray-400'
              }`}
            >
              {s}
            </div>
          ))}
        </div>
      </div>

      <h2 className="text-2xl font-bold text-center mb-8">
        {step === 1 ? '🎨 选一个代表你的形象' :
         step === 2 ? '💝 选一个代表TA的形象' :
         '✍️ 写一封情书'}
      </h2>

      {/* Step 1: 选发送方形象 */}
      {step === 1 && (
        <div className="space-y-4 animate-fade-in-up">
          <input
            type="text"
            value={senderName}
            onChange={e => setSenderName(e.target.value)}
            placeholder="你的名字（昵称）"
            className="w-full px-4 py-3 rounded-xl border-2 border-pink-200 focus:border-primary focus:outline-none transition-colors text-lg"
            maxLength={20}
          />
          <div className="grid grid-cols-3 gap-3">
            {CHARACTERS.map(c => (
              <button
                key={c.id}
                onClick={() => setSenderChar(c.id)}
                className={`rounded-xl p-4 transition-all ${
                  senderChar === c.id
                    ? 'bg-primary/10 border-2 border-primary shadow-md'
                    : 'bg-bg-card border-2 border-transparent hover:border-pink-200 shadow-sm'
                }`}
              >
                <div className="text-4xl mb-1">{c.emoji}</div>
                <div className="font-medium text-sm">{c.name}</div>
                <div className="text-xs text-text-light">{c.desc}</div>
              </button>
            ))}
          </div>
          <button
            onClick={() => senderName && setStep(2)}
            disabled={!senderName}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-semibold text-lg shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            下一步 →
          </button>
        </div>
      )}

      {/* Step 2: 选接收方形象 */}
      {step === 2 && (
        <div className="space-y-4 animate-fade-in-up">
          <input
            type="text"
            value={recipientName}
            onChange={e => setRecipientName(e.target.value)}
            placeholder="TA的名字（昵称）"
            className="w-full px-4 py-3 rounded-xl border-2 border-pink-200 focus:border-primary focus:outline-none transition-colors text-lg"
            maxLength={20}
          />
          <div className="grid grid-cols-3 gap-3">
            {CHARACTERS.map(c => (
              <button
                key={c.id}
                onClick={() => setRecipientChar(c.id)}
                className={`rounded-xl p-4 transition-all ${
                  recipientChar === c.id
                    ? 'bg-secondary/10 border-2 border-secondary shadow-md'
                    : 'bg-bg-card border-2 border-transparent hover:border-pink-200 shadow-sm'
                }`}
              >
                <div className="text-4xl mb-1">{c.emoji}</div>
                <div className="font-medium text-sm">{c.name}</div>
                <div className="text-xs text-text-light">{c.desc}</div>
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <button onClick={() => setStep(1)} className="flex-1 py-3 rounded-xl border-2 border-pink-200 text-text-light font-semibold hover:bg-pink-50 transition-all">
              ← 上一步
            </button>
            <button
              onClick={() => recipientName && setStep(3)}
              disabled={!recipientName}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-semibold text-lg shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              下一步 →
            </button>
          </div>
        </div>
      )}

      {/* Step 3: 写情书 */}
      {step === 3 && (
        <div className="space-y-4 animate-fade-in-up">
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="写一个标题 ✨"
            className="w-full px-4 py-3 rounded-xl border-2 border-pink-200 focus:border-primary focus:outline-none transition-colors text-lg"
            maxLength={50}
          />
          <textarea
            value={message}
            onChange={e => setMessage(e.target.value)}
            placeholder={`给 ${recipientName || 'TA'} 写一段话吧...\n\n可以是心里话，可以是小故事，可以是只属于你们的回忆 💕`}
            className="w-full px-4 py-3 rounded-xl border-2 border-pink-200 focus:border-primary focus:outline-none transition-colors text-base min-h-[200px] resize-none"
            maxLength={1000}
          />
          <div className="text-right text-xs text-text-light">
            {message.length}/1000
          </div>

          {/* 预览 */}
          {(senderName && recipientName) && (
            <div className="bg-bg-card rounded-xl p-4 shadow-sm border border-pink-100">
              <p className="text-sm text-text-light mb-2">💌 预览</p>
              <p className="text-sm">
                {senderName} 用小{CHARACTERS.find(c => c.id === senderChar)?.name || ''} 
                → {recipientName} 的小{CHARACTERS.find(c => c.id === recipientChar)?.name || ''}
              </p>
            </div>
          )}

          <div className="flex gap-3">
            <button onClick={() => setStep(2)} className="flex-1 py-3 rounded-xl border-2 border-pink-200 text-text-light font-semibold hover:bg-pink-50 transition-all">
              ← 上一步
            </button>
            <button
              onClick={handleSubmit}
              disabled={saving || !title || !message}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-semibold text-lg shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {saving ? '保存中...' : '💖 生成告白链接'}
            </button>
          </div>
        </div>
      )}

      {/* 套餐显示 */}
      <div className="mt-6 text-center">
        <span className="inline-block px-3 py-1 rounded-full text-xs bg-accent/20 text-yellow-700">
          {plan === 'premium' ? '🌟 豪华版' : plan === 'standard' ? '✨ 标准版' : '💫 基础版'}
        </span>
      </div>
    </main>
  )
}
