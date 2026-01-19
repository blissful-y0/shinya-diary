import type { AuthUser } from '@/types/auth'

/**
 * 개발용 Mock 사용자
 * NEXT_PUBLIC_USE_MOCK_AUTH=true 일 때 사용
 */
export const MOCK_USER: AuthUser = {
  id: 'mock-user-id-12345',
  email: 'test@example.com',
  createdAt: new Date().toISOString(),
}

/**
 * Mock 프로필 ID (DB에 실제로 존재해야 함)
 * 개발 시 Supabase에서 직접 생성하거나, seed 스크립트로 생성
 */
export const MOCK_PROFILE_ID = 'mock-profile-id-12345'

/**
 * Mock 인증 사용 여부
 */
export function useMockAuth(): boolean {
  return process.env.NEXT_PUBLIC_USE_MOCK_AUTH === 'true'
}
