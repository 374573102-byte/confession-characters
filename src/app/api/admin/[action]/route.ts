// 管理后台 API
import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import crypto from 'crypto'

function generateCode(prefix = 'LOVE'): string {
  const part1 = crypto.randomBytes(3).toString('hex').toUpperCase()
  const part2 = crypto.randomBytes(3).toString('hex').toUpperCase()
  return `${prefix}-${part1}-${part2}`
}

async function checkAdmin(request: Request): Promise<boolean> {
  const auth = request.headers.get('authorization')
  if (!auth || !auth.startsWith('Bearer ')) return false
  
  const token = auth.slice(7)
  const { data } = await supabase
    .from('admin_tokens')
    .select('id')
    .eq('token', token)
    .maybeSingle()
  return !!data
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ action: string }> }
) {
  const { action } = await params

  if (!(await checkAdmin(request))) {
    return NextResponse.json({ error: '未授权' }, { status: 401 })
  }

  try {
    switch (action) {
      case 'generate-codes': {
        const { count = 10, prefix = 'LOVE', plan_type = 'basic' } = await request.json()
        const codes = []
        for (let i = 0; i < count; i++) {
          codes.push({ code: generateCode(prefix), plan_type })
        }
        const { data, error } = await supabase.from('redemption_codes').insert(codes).select()
        if (error) throw error
        return NextResponse.json({ generated: data.length, codes: data.map((c: { code: string }) => c.code) })
      }

      case 'mark-used': {
        const { code } = await request.json()
        const { data, error } = await supabase
          .from('redemption_codes')
          .update({ used: true, used_at: new Date().toISOString() })
          .eq('code', code)
          .select()
        if (error) throw error
        return NextResponse.json({ success: true, data })
      }

      default:
        return NextResponse.json({ error: '未知操作' }, { status: 400 })
    }
  } catch (err) {
    console.error('Admin API error:', err)
    return NextResponse.json({ error: '操作失败' }, { status: 500 })
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ action: string }> }
) {
  const { action } = await params

  if (!(await checkAdmin(request))) {
    return NextResponse.json({ error: '未授权' }, { status: 401 })
  }

  try {
    switch (action) {
      case 'codes': {
        const { data, error } = await supabase
          .from('redemption_codes')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(100)
        if (error) throw error
        return NextResponse.json({ codes: data })
      }

      case 'confessions': {
        const { data, error } = await supabase
          .from('confessions')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(50)
        if (error) throw error
        return NextResponse.json({ confessions: data })
      }

      default:
        return NextResponse.json({ error: '未知操作' }, { status: 400 })
    }
  } catch (err) {
    console.error('Admin API error:', err)
    return NextResponse.json({ error: '操作失败' }, { status: 500 })
  }
}
