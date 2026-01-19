'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { AuthProvider } from '@/contexts/AuthContext'
import { ToastProvider } from '@/components/ui'

/**
 * 앱 전역 Provider 래퍼
 * - React Query
 * - Auth Context
 * - Toast
 */
export function Providers({ children }: { children: ReactNode }) {
  // QueryClient를 useState로 생성하여 SSR 시 클라이언트 간 공유 방지
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // 5분간 캐시 유지
            staleTime: 5 * 60 * 1000,
            // 10분간 캐시 보관
            gcTime: 10 * 60 * 1000,
            // 창 포커스시 자동 갱신 비활성화
            refetchOnWindowFocus: false,
            // 재시도 3번
            retry: 3,
          },
        },
      })
  )

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>{children}</ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  )
}
