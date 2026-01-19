'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { AuthUser, AuthStatus } from '@/types/auth'
import { mapSupabaseUser } from '@/types/auth'

/**
 * 인증 상태 관리 훅
 * 로그인/로그아웃 및 사용자 정보 제공
 */
export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [status, setStatus] = useState<AuthStatus>('loading')

  // Supabase 클라이언트는 useMemo로 메모이제이션
  const supabase = useMemo(() => {
    // 클라이언트 사이드에서만 생성
    if (typeof window === 'undefined') return null
    try {
      return createClient()
    } catch {
      return null
    }
  }, [])

  // 초기 세션 확인 및 인증 상태 변경 구독
  useEffect(() => {
    if (!supabase) {
      setStatus('unauthenticated')
      return
    }

    // 현재 세션 확인
    const checkSession = async () => {
      try {
        const {
          data: { user: currentUser },
        } = await supabase.auth.getUser()

        if (currentUser) {
          setUser(mapSupabaseUser(currentUser))
          setStatus('authenticated')
        } else {
          setUser(null)
          setStatus('unauthenticated')
        }
      } catch {
        setUser(null)
        setStatus('unauthenticated')
      }
    }

    checkSession()

    // 인증 상태 변경 구독
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        setUser(mapSupabaseUser(session.user))
        setStatus('authenticated')
      } else if (event === 'SIGNED_OUT') {
        setUser(null)
        setStatus('unauthenticated')
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [supabase])

  // Google 로그인
  const signInWithGoogle = useCallback(async () => {
    if (!supabase) {
      throw new Error('Supabase 클라이언트가 초기화되지 않았습니다')
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/api/auth/callback`,
      },
    })

    if (error) {
      throw new Error(error.message)
    }
  }, [supabase])

  // 로그아웃
  const signOut = useCallback(async () => {
    if (!supabase) {
      throw new Error('Supabase 클라이언트가 초기화되지 않았습니다')
    }

    const { error } = await supabase.auth.signOut()

    if (error) {
      throw new Error(error.message)
    }
  }, [supabase])

  return {
    user,
    status,
    isLoading: status === 'loading',
    isAuthenticated: status === 'authenticated',
    signInWithGoogle,
    signOut,
  }
}
