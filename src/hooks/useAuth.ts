'use client'

import { useCallback, useEffect, useState } from 'react'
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
  const supabase = createClient()

  // 초기 세션 확인 및 인증 상태 변경 구독
  useEffect(() => {
    // 현재 세션 확인
    const checkSession = async () => {
      try {
        const { data: { user: currentUser } } = await supabase.auth.getUser()
        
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
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          setUser(mapSupabaseUser(session.user))
          setStatus('authenticated')
        } else if (event === 'SIGNED_OUT') {
          setUser(null)
          setStatus('unauthenticated')
        }
      }
    )

    return () => {
      subscription.unsubscribe()
    }
  }, [supabase.auth])

  // Google 로그인
  const signInWithGoogle = useCallback(async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/api/auth/callback`,
      },
    })

    if (error) {
      throw new Error(error.message)
    }
  }, [supabase.auth])

  // 로그아웃
  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut()

    if (error) {
      throw new Error(error.message)
    }
  }, [supabase.auth])

  return {
    user,
    status,
    isLoading: status === 'loading',
    isAuthenticated: status === 'authenticated',
    signInWithGoogle,
    signOut,
  }
}
