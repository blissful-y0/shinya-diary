'use client'

import { Suspense, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { GoogleLoginButton } from '@/components/auth'
import { useAuthContext } from '@/contexts/AuthContext'

/**
 * 로그인 페이지 내부 컴포넌트
 * useSearchParams 사용을 위해 Suspense로 감싸야 함
 */
function LoginContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { isAuthenticated, isLoading } = useAuthContext()

  const error = searchParams.get('error')
  const redirect = searchParams.get('redirect') ?? '/groups'

  // 이미 로그인된 경우 리다이렉트
  useEffect(() => {
    if (isAuthenticated) {
      router.push(redirect)
    }
  }, [isAuthenticated, redirect, router])

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-black border-t-transparent" />
      </div>
    )
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* 로고 및 타이틀 */}
        <div className="mb-12 text-center">
          <h1 className="mb-2 text-3xl font-light tracking-tight">교환일기</h1>
          <p className="text-sm text-gray-500">
            소중한 사람들과 하루를 나누세요
          </p>
        </div>

        {/* 로그인 박스 */}
        <div className="rounded-lg border border-gray-200 bg-white p-8">
          <div className="mb-6 text-center">
            <h2 className="text-lg font-medium">로그인</h2>
            <p className="mt-1 text-xs text-gray-500">
              계정이 없으면 자동으로 생성됩니다
            </p>
          </div>

          {/* 에러 메시지 */}
          {error && (
            <div className="mb-4 rounded-md bg-red-50 p-3 text-center text-sm text-red-600">
              {error === 'auth_callback_error'
                ? '로그인 중 문제가 발생했습니다. 다시 시도해주세요.'
                : '오류가 발생했습니다.'}
            </div>
          )}

          {/* Google 로그인 버튼 */}
          <GoogleLoginButton />
        </div>

        {/* 하단 정보 */}
        <p className="mt-8 text-center text-xs text-gray-400">
          로그인하면 <span className="underline">이용약관</span>과{' '}
          <span className="underline">개인정보처리방침</span>에 동의하게 됩니다
        </p>
      </div>
    </main>
  )
}

/**
 * 로그인 페이지
 * 블랙&화이트 미니멀 디자인의 일기장 느낌
 */
export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-black border-t-transparent" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  )
}
