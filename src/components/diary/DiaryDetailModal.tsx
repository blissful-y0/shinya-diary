'use client'

import { useState } from 'react'
import { X, Send, MoreHorizontal, Trash2, MessageCircle } from 'lucide-react'
import { Avatar, Spinner } from '@/components/ui'
import { useDiary, useCreateComment, useDeleteComment, useDeleteDiary } from '@/hooks/useDiaries'
import { cn, formatRelativeTime, formatDate } from '@/lib/utils'

interface DiaryDetailModalProps {
  diaryId: string | null
  onClose: () => void
}

/**
 * 일기 상세 모달
 * 일기 내용 + 댓글 표시
 */
export function DiaryDetailModal({ diaryId, onClose }: DiaryDetailModalProps) {
  const { data: diary, isLoading } = useDiary(diaryId)
  const createComment = useCreateComment()
  const deleteComment = useDeleteComment()
  const deleteDiary = useDeleteDiary()

  const [commentText, setCommentText] = useState('')
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [showDiaryMenu, setShowDiaryMenu] = useState(false)

  // 모달이 열려있지 않으면 렌더링하지 않음
  if (!diaryId) return null

  // 댓글 작성 핸들러
  const handleSubmitComment = async () => {
    if (!diary || !commentText.trim()) return

    try {
      await createComment.mutateAsync({
        diaryId: diary.id,
        content: commentText.trim(),
      })
      setCommentText('')
    } catch (error) {
      alert(error instanceof Error ? error.message : '댓글 작성에 실패했어요')
    }
  }

  // 댓글 삭제 핸들러
  const handleDeleteComment = async (commentId: string) => {
    if (!confirm('댓글을 삭제할까요?')) return

    try {
      await deleteComment.mutateAsync(commentId)
    } catch (error) {
      alert(error instanceof Error ? error.message : '댓글 삭제에 실패했어요')
    }
  }

  // 일기 삭제 핸들러
  const handleDeleteDiary = async () => {
    if (!diary) return
    if (!confirm('정말 이 일기를 삭제할까요?')) return

    try {
      await deleteDiary.mutateAsync(diary.id)
      onClose()
    } catch (error) {
      alert(error instanceof Error ? error.message : '일기 삭제에 실패했어요')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 오버레이 */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* 모달 콘텐츠 */}
      <div className="relative z-10 flex h-[90vh] w-full max-w-lg flex-col bg-white md:rounded-lg">
        {/* 헤더 */}
        <header className="flex shrink-0 items-center justify-between border-b border-gray-100 px-4 py-3">
          <button
            onClick={onClose}
            className="rounded-full p-1 hover:bg-gray-100"
            aria-label="닫기"
          >
            <X className="h-6 w-6" />
          </button>
          <h2 className="font-semibold">일기</h2>
          <div className="w-8" /> {/* 정렬용 빈 공간 */}
        </header>

        {/* 본문 */}
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Spinner size="lg" />
            </div>
          ) : !diary ? (
            <div className="flex items-center justify-center py-16">
              <p className="text-gray-500">일기를 찾을 수 없어요</p>
            </div>
          ) : (
            <>
              {/* 작성자 정보 */}
              <div className="flex items-center gap-3 px-4 py-3">
                <Avatar
                  size="sm"
                  src={diary.author.profile_image_url || undefined}
                  fallback={diary.author.profile_name}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">
                    {diary.author.profile_name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatDate(diary.date)} · {formatRelativeTime(diary.createdAt)}
                  </p>
                </div>

                {/* 더보기 메뉴 (내 일기만) */}
                {diary.isMine && (
                  <div className="relative">
                    <button
                      onClick={() => setShowDiaryMenu(!showDiaryMenu)}
                      className="rounded-full p-1 hover:bg-gray-100"
                      aria-label="더보기"
                    >
                      <MoreHorizontal className="h-5 w-5 text-gray-600" />
                    </button>

                    {showDiaryMenu && (
                      <>
                        <div
                          className="fixed inset-0 z-10"
                          onClick={() => setShowDiaryMenu(false)}
                        />
                        <div className="absolute right-0 top-8 z-20 w-32 rounded-md border border-gray-200 bg-white shadow-lg">
                          <button
                            onClick={() => {
                              setShowDiaryMenu(false)
                              handleDeleteDiary()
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
              </div>

              {/* 이미지 */}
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
                      {currentImageIndex > 0 && (
                        <button
                          onClick={() => setCurrentImageIndex((prev) => prev - 1)}
                          className="absolute left-2 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center rounded-full bg-black/50 text-white"
                          aria-label="이전 이미지"
                        >
                          &lt;
                        </button>
                      )}
                      {currentImageIndex < diary.images.length - 1 && (
                        <button
                          onClick={() => setCurrentImageIndex((prev) => prev + 1)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center rounded-full bg-black/50 text-white"
                          aria-label="다음 이미지"
                        >
                          &gt;
                        </button>
                      )}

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

              {/* 일기 내용 */}
              <div className="px-4 py-3">
                <p className="text-sm font-serif leading-relaxed whitespace-pre-wrap">
                  {diary.content}
                </p>
              </div>

              {/* 댓글 섹션 */}
              <div className="border-t border-gray-100">
                <div className="flex items-center gap-2 px-4 py-2 text-gray-600">
                  <MessageCircle className="h-5 w-5" />
                  <span className="text-sm font-medium">
                    댓글 {diary.comments.length}개
                  </span>
                </div>

                {/* 댓글 목록 */}
                <div className="divide-y divide-gray-50">
                  {diary.comments.map((comment) => (
                    <CommentItem
                      key={comment.id}
                      comment={comment}
                      onDelete={() => handleDeleteComment(comment.id)}
                    />
                  ))}
                </div>

                {diary.comments.length === 0 && (
                  <p className="px-4 py-8 text-center text-sm text-gray-400">
                    아직 댓글이 없어요
                  </p>
                )}
              </div>
            </>
          )}
        </div>

        {/* 댓글 입력 */}
        {diary && (
          <div className="shrink-0 border-t border-gray-100 px-4 py-3">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleSubmitComment()
                  }
                }}
                placeholder="댓글 달기..."
                className="flex-1 rounded-full border border-gray-200 px-4 py-2 text-sm focus:border-black focus:outline-none"
                maxLength={500}
              />
              <button
                onClick={handleSubmitComment}
                disabled={!commentText.trim() || createComment.isPending}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-black text-white disabled:bg-gray-300"
                aria-label="댓글 작성"
              >
                {createComment.isPending ? (
                  <Spinner size="sm" className="text-white" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// 댓글 아이템 컴포넌트
interface CommentItemProps {
  comment: {
    id: string
    content: string
    created_at: string
    author: {
      id: string
      profile_name: string
      profile_image_url: string | null
    }
  }
  onDelete: () => void
}

function CommentItem({ comment, onDelete }: CommentItemProps) {
  const [showMenu, setShowMenu] = useState(false)

  return (
    <div className="flex gap-3 px-4 py-3">
      <Avatar
        size="xs"
        src={comment.author.profile_image_url || undefined}
        fallback={comment.author.profile_name}
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">{comment.author.profile_name}</span>
          <span className="text-xs text-gray-400">
            {formatRelativeTime(comment.created_at)}
          </span>
        </div>
        <p className="mt-0.5 text-sm text-gray-700">{comment.content}</p>
      </div>

      {/* 삭제 버튼 (추후 본인 댓글만 표시하도록 수정 필요) */}
      <div className="relative">
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="rounded-full p-1 hover:bg-gray-100"
          aria-label="더보기"
        >
          <MoreHorizontal className="h-4 w-4 text-gray-400" />
        </button>

        {showMenu && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setShowMenu(false)}
            />
            <div className="absolute right-0 top-6 z-20 w-24 rounded-md border border-gray-200 bg-white shadow-lg">
              <button
                onClick={() => {
                  setShowMenu(false)
                  onDelete()
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-xs text-red-600 hover:bg-gray-50"
              >
                <Trash2 className="h-3 w-3" />
                삭제
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
