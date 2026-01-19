/**
 * 메인 레이아웃
 * 중앙 정렬 컨테이너 + 하단 네비게이션
 */
import { type ReactNode } from 'react'
import { PageWrapper, Container, BottomNav } from '@/components/layout'

export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <PageWrapper>
      <Container>
        {children}
        <BottomNav />
      </Container>
    </PageWrapper>
  )
}
