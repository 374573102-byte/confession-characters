// POST /api/create-confession - 创建表白记录
import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import crypto from 'crypto'

function generateShortCode(): string {
  return crypto.randomBytes(4).toString('base64url').slice(0, 6).toLowerCase()
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { code, sender_name, sender_image, recipient_name, recipient_image, title, message, scheduled_at } = body

    if (!code || !sender_name || !recipient_name) {
      return NextResponse.json({ error: '缺少必填字段' }, { status: 400 })
    }

    const trimmedCode = code.trim().toUpperCase()

    // 检查兑换码是否已使用
    const { data: codeData, error: codeError } = await supabase
      .from('redemption_codes')
      .select('code, used')
      .eq('code', trimmedCode)
      .single()

    if (codeError || !codeData) {
      return NextResponse.json({ error: '兑换码无效' }, { status: 404 })
    }

    if (codeData.used) {
      return NextResponse.json({ error: '兑换码已被使用' }, { status: 409 })
    }

    // 生成短代码（最多重试5次避免冲突）
    let shortCode = ''
    for (let i = 0; i < 5; i++) {
      shortCode = generateShortCode()
      const { data: existing } = await supabase
        .from('confessions')
        .select('short_code')
        .eq('short_code', shortCode)
        .maybeSingle()
      if (!existing) break
    }

    // 插入表白记录
    const { data, error } = await supabase
      .from('confessions')
      .insert({
        code: trimmedCode,
        short_code: shortCode,
        sender_name,
        sender_image: sender_image || 'character-1',
        recipient_name,
        recipient_image: recipient_image || 'character-1',
        title: title || '',
        message: message || '',
        status: 'draft',
        scheduled_at: scheduled_at || null,
      })
      .select('short_code, title, sender_name, recipient_name')
      .single()

    if (error) {
      console.error('Insert error:', error)
      return NextResponse.json({ error: '创建失败' }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      short_code: data.short_code,
      url: `/c/${data.short_code}`,
    })
  } catch (err) {
    console.error('Create confession error:', err)
    return NextResponse.json({ error: '服务器错误' }, { status: 500 })
  }
}
