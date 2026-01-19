/**
 * 인증 관련 타입 정의
 */

import type { User as SupabaseUser } from '@supabase/supabase-js'

// 인증된 사용자 정보
export interface AuthUser {
  id: string
  email: string
  profileId?: string // profiles 테이블의 id
  createdAt: string
}

// 인증 상태
export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

// 인증 컨텍스트 값
export interface AuthContextValue {
  user: AuthUser | null
  status: AuthStatus
  signInWithGoogle: () => Promise<void>
  signOut: () => Promise<void>
}

// Supabase User를 AuthUser로 변환
export function mapSupabaseUser(user: SupabaseUser): AuthUser {
  return {
    id: user.id,
    email: user.email ?? '',
    createdAt: user.created_at,
  }
}

// 인증 에러 타입
export interface AuthError {
  code: string
  message: string
}

// 로그인 결과
export interface SignInResult {
  success: boolean
  user?: AuthUser
  error?: AuthError
}

// 로그아웃 결과
export interface SignOutResult {
  success: boolean
  error?: AuthError
}
