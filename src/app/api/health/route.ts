import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'

const NO_STORE = { 'Cache-Control': 'no-store' }

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  const timestamp = new Date().toISOString()

  if (!url || !key) {
    return NextResponse.json(
      { status: 'error', db: 'down', timestamp },
      { status: 503, headers: NO_STORE }
    )
  }

  const started = Date.now()
  try {
    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
    const { error } = await supabase
      .from('accounts')
      .select('id', { head: true, count: 'exact' })
      .limit(1)
      .abortSignal(AbortSignal.timeout(8000))

    const latencyMs = Date.now() - started
    if (error) {
      return NextResponse.json(
        { status: 'error', db: 'down', latencyMs, timestamp },
        { status: 503, headers: NO_STORE }
      )
    }
    return NextResponse.json(
      { status: 'ok', db: 'up', latencyMs, timestamp },
      { status: 200, headers: NO_STORE }
    )
  } catch {
    return NextResponse.json(
      { status: 'error', db: 'down', latencyMs: Date.now() - started, timestamp },
      { status: 503, headers: NO_STORE }
    )
  }
}
