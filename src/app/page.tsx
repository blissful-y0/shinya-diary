import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

/**
 * Mock 인증 사용 여부 (서버 사이드)
 */
function useMockAuth(): boolean {
  return process.env.NEXT_PUBLIC_USE_MOCK_AUTH === 'true'
}

/**
 * 홈 페이지
 * 로그인 여부에 따라 그룹 목록 또는 로그인 페이지로 리다이렉트
 */
export default async function Home() {
  // Mock 모드에서는 항상 로그인된 것으로 처리
  if (useMockAuth()) {
    redirect('/groups')
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect('/groups')
  } else {
    redirect('/login')
  }
}
