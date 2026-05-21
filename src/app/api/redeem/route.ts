// POST /api/redeem - 验证兑换码
import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import crypto from 'crypto'

export async function POST(request: Request) {
  try {
    const { code } = await request.json()
    if (!code || typeof code !== 'string') {
      return NextResponse.json({ error: '请输入兑换码' }, { status: 400 })
    }

    const trimmed = code.trim().toUpperCase()

    // 查兑换码
    const { data, error } = await supabase
      .from('redemption_codes')
      .select('code, plan_type, used, expires_at')
      .eq('code', trimmed)
      .single()

    if (error || !data) {
      return NextResponse.json({ error: '兑换码无效' }, { status: 404 })
    }

    if (data.used) {
      return NextResponse.json({ error: '该兑换码已被使用' }, { status: 409 })
    }

    if (data.expires_at && new Date(data.expires_at) < new Date()) {
      return NextResponse.json({ error: '兑换码已过期' }, { status: 410 })
    }

    return NextResponse.json({
      valid: true,
      plan_type: data.plan_type,
    })
  } catch (err) {
    console.error('Redeem error:', err)
    return NextResponse.json({ error: '服务器错误' }, { status: 500 })
  }
}
