import { type ReactNode } from 'react'
import { BottomNav } from '@/components/common'

/**
 * 메인 레이아웃
 * 인증된 사용자용 레이아웃 (하단 네비게이션 포함)
 */
export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <BottomNav />
    </>
  )
}
