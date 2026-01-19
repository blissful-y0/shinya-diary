'use client'

import Link from 'next/link'
import { ArrowLeft, MoreHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'

interface HeaderProps {
  title?: string
  showBack?: boolean
  onBack?: () => void
  backHref?: string
  rightAction?: React.ReactNode
  className?: string
}

/**
 * 헤더 컴포넌트
 * Instagram 스타일의 상단 네비게이션
 */
export function Header({
  title,
  showBack = false,
  onBack,
  backHref,
  rightAction,
  className,
}: HeaderProps) {
  const BackButton = () => {
    const backContent = (
      <button
        onClick={onBack}
        className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-gray-100"
        aria-label="뒤로 가기"
      >
        <ArrowLeft className="h-6 w-6" />
      </button>
    )

    if (backHref) {
      return <Link href={backHref}>{backContent}</Link>
    }

    return backContent
  }

  return (
    <header
      className={cn(
        'sticky top-0 z-40 flex h-14 items-center justify-between border-b border-gray-200 bg-white px-4',
        className
      )}
    >
      {/* 왼쪽: 뒤로가기 또는 로고 */}
      <div className="flex min-w-[40px] items-center">
        {showBack ? (
          <BackButton />
        ) : (
          <Link href="/groups" className="text-xl font-light tracking-tight">
            교환일기
          </Link>
        )}
      </div>

      {/* 가운데: 타이틀 */}
      {title && (
        <h1 className="absolute left-1/2 -translate-x-1/2 text-base font-semibold">
          {title}
        </h1>
      )}

      {/* 오른쪽: 액션 버튼 */}
      <div className="flex min-w-[40px] items-center justify-end">
        {rightAction}
      </div>
    </header>
  )
}

/**
 * 메뉴 버튼 컴포넌트
 */
export function MenuButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-gray-100"
      aria-label="메뉴"
    >
      <MoreHorizontal className="h-6 w-6" />
    </button>
  )
}
