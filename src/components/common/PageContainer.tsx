import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface PageContainerProps {
  children: ReactNode
  className?: string
  noPadding?: boolean
  noBottomNav?: boolean
}

/**
 * 페이지 컨테이너 컴포넌트
 * 최대 너비 제한 및 하단 네비 공간 확보
 */
export function PageContainer({
  children,
  className,
  noPadding = false,
  noBottomNav = false,
}: PageContainerProps) {
  return (
    <div
      className={cn(
        'mx-auto min-h-screen max-w-screen-sm',
        !noPadding && 'px-4',
        !noBottomNav && 'pb-20', // 하단 네비게이션 공간
        className
      )}
    >
      {children}
    </div>
  )
}
