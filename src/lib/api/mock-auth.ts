import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

/**
 * Mock 사용자 정보 (개발용)
 */
export const MOCK_USER = {
  id: 'mock-user-id-12345',
  email: 'test@example.com',
}

/**
 * Mock 프로필 정보 (개발용)
 * 실제 DB에 이 ID로 프로필이 있어야 함
 */
export const MOCK_PROFILE = {
  id: 'mock-profile-id-12345',
  user_id: MOCK_USER.id,
  email: MOCK_USER.email,
}

/**
 * Mock 인증 사용 여부
 */
export function useMockAuth(): boolean {
  return process.env.NEXT_PUBLIC_USE_MOCK_AUTH === 'true'
}

/**
 * API 라우트용 Supabase 클라이언트 생성
 */
export async function getSupabase() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // 무시
          }
        },
      },
    }
  )
}

/**
 * 현재 인증된 사용자 조회 (Mock 지원)
 * API 라우트에서 사용
 */
export async function getCurrentUser() {
  if (useMockAuth()) {
    return MOCK_USER
  }

  const supabase = await getSupabase()
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

/**
 * 현재 사용자의 프로필 조회 (Mock 지원)
 * API 라우트에서 사용
 */
export async function getCurrentProfile(supabase: ReturnType<typeof createServerClient>) {
  if (useMockAuth()) {
    // Mock 모드에서는 DB에서 mock 프로필을 찾거나 생성
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', MOCK_USER.email)
      .maybeSingle()

    if (existingProfile) {
      return existingProfile
    }

    // Mock 프로필이 없으면 생성 시도
    const { data: newProfile } = await supabase
      .from('profiles')
      .insert({
        user_id: MOCK_USER.id,
        email: MOCK_USER.email,
      })
      .select('id')
      .single()

    return newProfile
  }

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('user_id', user.id)
    .is('deleted_at', null)
    .single()

  return profile
}
