'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface RedemptionCode {
  id: number
  code: string
  plan_type: string
  used: boolean
  used_at: string | null
  created_at: string
}

interface Confession {
  id: number
  short_code: string
  sender_name: string
  recipient_name: string
  title: string
  status: string
  created_at: string
}

const ADMIN_TOKEN = 'admin-yxh82668573'

export default function AdminPage() {
  const [tab, setTab] = useState<'codes' | 'confessions'>('codes')
  const [codes, setCodes] = useState<RedemptionCode[]>([])
  const [confessions, setConfessions] = useState<Confession[]>([])
  const [loading, setLoading] = useState(true)
  const [genCount, setGenCount] = useState(10)
  const [genPrefix, setGenPrefix] = useState('LOVE')
  const [genPlan, setGenPlan] = useState('basic')

  useEffect(() => {
    fetchData()
  }, [tab])

  const fetchData = async () => {
    setLoading(true)
    try {
      const endpoint = tab === 'codes' ? 'codes' : 'confessions'
      const res = await fetch(`/api/admin/${endpoint}`, {
        headers: { Authorization: `Bearer ${ADMIN_TOKEN}` },
      })
      const data = await res.json()
      if (tab === 'codes') setCodes(data.codes || [])
      else setConfessions(data.confessions || [])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const generateCodes = async () => {
    const res = await fetch('/api/admin/generate-codes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ADMIN_TOKEN}` },
      body: JSON.stringify({ count: genCount, prefix: genPrefix, plan_type: genPlan }),
    })
    const data = await res.json()
    if (data.codes) {
      alert(`生成了 ${data.codes.length} 个兑换码！\n${data.codes.join('\n')}`)
      fetchData()
    }
  }

  return (
    <main className="min-h-screen px-4 py-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">🎛️ 管理后台</h1>
        <Link href="/" className="text-sm text-text-light hover:text-primary transition-colors">← 首页</Link>
      </div>

      {/* Tab切换 */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setTab('codes')}
          className={`px-4 py-2 rounded-lg font-medium transition-all ${
            tab === 'codes' ? 'bg-primary text-white' : 'bg-gray-100 text-text-light hover:bg-gray-200'
          }`}
        >
          🎫 兑换码
        </button>
        <button
          onClick={() => setTab('confessions')}
          className={`px-4 py-2 rounded-lg font-medium transition-all ${
            tab === 'confessions' ? 'bg-primary text-white' : 'bg-gray-100 text-text-light hover:bg-gray-200'
          }`}
        >
          💌 表白记录
        </button>
      </div>

      {tab === 'codes' && (
        <div className="space-y-6">
          {/* 生成兑换码 */}
          <div className="bg-bg-card rounded-xl p-4 shadow-sm space-y-3">
            <h2 className="font-semibold">生成兑换码</h2>
            <div className="flex gap-3 flex-wrap">
              <input
                type="number"
                value={genCount}
                onChange={e => setGenCount(Number(e.target.value))}
                className="w-20 px-3 py-2 rounded-lg border border-gray-200 text-center"
                min={1}
                max={100}
              />
              <input
                type="text"
                value={genPrefix}
                onChange={e => setGenPrefix(e.target.value.toUpperCase())}
                className="w-24 px-3 py-2 rounded-lg border border-gray-200 text-center uppercase"
                maxLength={6}
              />
              <select
                value={genPlan}
                onChange={e => setGenPlan(e.target.value)}
                className="px-3 py-2 rounded-lg border border-gray-200"
              >
                <option value="basic">基础版</option>
                <option value="standard">标准版</option>
                <option value="premium">豪华版</option>
              </select>
              <button
                onClick={generateCodes}
                className="px-4 py-2 rounded-lg bg-primary text-white font-medium hover:opacity-90 transition-all"
              >
                生成
              </button>
            </div>
          </div>

          {/* 兑换码列表 */}
          <div className="bg-bg-card rounded-xl shadow-sm overflow-hidden">
            <div className="p-3 border-b border-gray-100 font-medium text-sm text-text-light">
              {loading ? '加载中...' : `共 ${codes.length} 个兑换码`}
            </div>
            <div className="divide-y divide-gray-100">
              {codes.map(c => (
                <div key={c.id} className="flex items-center justify-between p-3 text-sm">
                  <div>
                    <span className="font-mono font-medium">{c.code}</span>
                    <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                      c.plan_type === 'premium' ? 'bg-yellow-100 text-yellow-700' :
                      c.plan_type === 'standard' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {c.plan_type}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${
                      c.used ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {c.used ? '已使用' : '未使用'}
                    </span>
                    <span className="text-xs text-text-light">
                      {new Date(c.created_at).toLocaleDateString('zh-CN')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'confessions' && (
        <div className="space-y-4">
          {loading ? (
            <p className="text-text-light">加载中...</p>
          ) : confessions.length === 0 ? (
            <p className="text-text-light">暂无表白记录</p>
          ) : (
            confessions.map(c => (
              <div key={c.id} className="bg-bg-card rounded-xl p-4 shadow-sm space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">{c.title || '无标题'}</h3>
                  <span className={`px-2 py-0.5 rounded-full text-xs ${
                    c.status === 'draft' ? 'bg-gray-100 text-gray-500' :
                    c.status === 'sent' ? 'bg-blue-100 text-blue-700' :
                    c.status === 'viewed' ? 'bg-purple-100 text-purple-700' :
                    c.status === 'accepted' ? 'bg-green-100 text-green-700' :
                    'bg-orange-100 text-orange-700'
                  }`}>{c.status}</span>
                </div>
                <p className="text-sm text-text-light">
                  {c.sender_name} → {c.recipient_name}
                </p>
                <div className="flex items-center justify-between text-xs text-text-light">
                  <span>{new Date(c.created_at).toLocaleString('zh-CN')}</span>
                  <Link href={`/c/${c.short_code}`} className="text-primary hover:underline" target="_blank">
                    查看 →
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </main>
  )
}
