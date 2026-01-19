import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * 로그아웃 처리
 * 세션을 종료하고 로그인 페이지로 리다이렉트
 */
export async function POST() {
  const supabase = await createClient()
  
  await supabase.auth.signOut()

  return NextResponse.json({ success: true })
}
