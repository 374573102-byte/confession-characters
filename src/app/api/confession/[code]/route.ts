// GET /api/confession/[code] - 获取表白详情
import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params

    const { data, error } = await supabase
      .from('confessions')
      .select('*')
      .eq('short_code', code.toLowerCase())
      .single()

    if (error || !data) {
      return NextResponse.json({ error: '找不到这条表白' }, { status: 404 })
    }

    // 不暴露兑换码
    const { code: _, ...safeData } = data

    return NextResponse.json(safeData)
  } catch (err) {
    console.error('Fetch confession error:', err)
    return NextResponse.json({ error: '服务器错误' }, { status: 500 })
  }
}
