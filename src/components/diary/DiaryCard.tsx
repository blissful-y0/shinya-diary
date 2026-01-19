'use client'

import { useState } from 'react'
import { MessageCircle, MoreHorizontal, Trash2, Lock } from 'lucide-react'
import { Avatar } from '@/components/ui'
import { cn, formatRelativeTime } from '@/lib/utils'

// 일기 작성자 타입
interface DiaryAuthor {
  id: string
  profile_name: string
  profile_image_url: string | null
}

// 일기 이미지 타입
interface DiaryImage {
  id: string
  image_url: string
  order_index: number
}

// 일기 타입
export interface DiaryCardData {
  id: string
  content: string
  date: string
  createdAt: string
  author: DiaryAuthor
  images: DiaryImage[]
  commentCount: number
  isMine: boolean
}

interface DiaryCardProps {
  diary: DiaryCardData
  canView: boolean
  onClick?: () => void
  onDelete?: () => void
  className?: string
}

/**
 * 일기 카드 컴포넌트
 * Instagram 포스트 스타일의 일기 표시
 */
export function DiaryCard({
  diary,
  canView,
  onClick,
  onDelete,
  className,
}: DiaryCardProps) {
  const [showMenu, setShowMenu] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  // 열람 불가능한 경우 (오늘 일기를 안 썼으면 다른 사람 일기 못 봄)
  if (!canView && !diary.isMine) {
    return (
      <article className={cn('bg-white border-b border-gray-100', className)}>
        {/* 헤더 */}
        <header className="flex items-center gap-3 px-4 py-3">
          <Avatar
            size="sm"
            src={diary.author.profile_image_url || undefined}
            fallback={diary.author.profile_name}
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">
              {diary.author.profile_name}
            </p>
            <p className="text-xs text-gray-500">{formatRelativeTime(diary.createdAt)}</p>
          </div>
        </header>

        {/* 잠금 상태 표시 */}
        <div className="flex flex-col items-center justify-center py-12 px-4 bg-gray-50">
          <Lock className="h-12 w-12 text-gray-300 mb-3" />
          <p className="text-sm text-gray-500 text-center">
            오늘 일기를 작성하면 볼 수 있어요
          </p>
        </div>
      </article>
    )
  }

  return (
    <article
      className={cn('bg-white border-b border-gray-100', className)}
      onClick={onClick}
    >
      {/* 헤더 */}
      <header className="flex items-center gap-3 px-4 py-3">
        <Avatar
          size="sm"
          src={diary.author.profile_image_url || undefined}
          fallback={diary.author.profile_name}
        />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate">
            {diary.author.profile_name}
          </p>
          <p className="text-xs text-gray-500">{formatRelativeTime(diary.createdAt)}</p>
        </div>

        {/* 더보기 메뉴 (내 일기만) */}
        {diary.isMine && onDelete && (
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation()
                setShowMenu(!showMenu)
              }}
              className="p-1 rounded-full hover:bg-gray-100"
              aria-label="더보기"
            >
              <MoreHorizontal className="h-5 w-5 text-gray-600" />
            </button>

            {showMenu && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={(e) => {
                    e.stopPropagation()
                    setShowMenu(false)
                  }}
                />
                <div className="absolute right-0 top-8 z-20 w-32 rounded-md border border-gray-200 bg-white shadow-lg">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setShowMenu(false)
                      onDelete()
                    }}
                    className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-gray-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    삭제
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </header>

      {/* 이미지 캐러셀 */}
      {diary.images.length > 0 && (
        <div className="relative aspect-square bg-gray-100">
          <img
            src={diary.images[currentImageIndex].image_url}
            alt={`일기 이미지 ${currentImageIndex + 1}`}
            className="h-full w-full object-cover"
          />

          {/* 이미지 인디케이터 (2장 이상일 때) */}
          {diary.images.length > 1 && (
            <>
              {/* 좌우 버튼 */}
              {currentImageIndex > 0 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setCurrentImageIndex((prev) => prev - 1)
                  }}
                  className="absolute left-2 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center rounded-full bg-black/50 text-white"
                  aria-label="이전 이미지"
                >
                  &lt;
                </button>
              )}
              {currentImageIndex < diary.images.length - 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setCurrentImageIndex((prev) => prev + 1)
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center rounded-full bg-black/50 text-white"
                  aria-label="다음 이미지"
                >
                  &gt;
                </button>
              )}

              {/* 도트 인디케이터 */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1">
                {diary.images.map((_, idx) => (
                  <span
                    key={idx}
                    className={cn(
                      'h-1.5 w-1.5 rounded-full transition-colors',
                      idx === currentImageIndex ? 'bg-white' : 'bg-white/50'
                    )}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* 콘텐츠 */}
      <div className="px-4 py-3">
        <p className="text-sm font-serif leading-relaxed whitespace-pre-wrap line-clamp-4">
          {diary.content}
        </p>
      </div>

      {/* 푸터 */}
      <footer className="flex items-center gap-4 px-4 pb-3">
        <button
          onClick={(e) => {
            e.stopPropagation()
            onClick?.()
          }}
          className="flex items-center gap-1.5 text-gray-600 hover:text-black"
        >
          <MessageCircle className="h-5 w-5" />
          <span className="text-sm">{diary.commentCount}</span>
        </button>
      </footer>
    </article>
  )
}
