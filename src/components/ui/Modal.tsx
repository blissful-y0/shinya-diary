'use client'

import { useEffect, useCallback, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  children: ReactNode
  title?: string
  className?: string
  showCloseButton?: boolean
}

/**
 * 모달 컴포넌트
 * 오버레이 + 중앙 정렬 다이얼로그
 */
export function Modal({
  isOpen,
  onClose,
  children,
  title,
  className,
  showCloseButton = true,
}: ModalProps) {
  // ESC 키로 닫기
  const handleEscape = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    },
    [onClose]
  )

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = 'unset'
    }
  }, [isOpen, handleEscape])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 오버레이 */}
      <div
        className="absolute inset-0 bg-black/50 animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* 모달 콘텐츠 */}
      <div
        className={cn(
          'relative z-10 w-full max-w-md rounded-lg bg-white shadow-xl animate-slide-up',
          className
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? 'modal-title' : undefined}
      >
        {/* 헤더 */}
        {(title || showCloseButton) && (
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
            {title && (
              <h2 id="modal-title" className="text-base font-semibold">
                {title}
              </h2>
            )}
            {showCloseButton && (
              <button
                onClick={onClose}
                className="ml-auto rounded-full p-1 hover:bg-gray-100"
                aria-label="닫기"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
        )}

        {/* 바디 */}
        <div className="p-4">{children}</div>
      </div>
    </div>
  )
}

/**
 * 확인/취소 모달
 */
interface ConfirmModalProps extends Omit<ModalProps, 'children'> {
  message: string
  confirmText?: string
  cancelText?: string
  onConfirm: () => void
  isDestructive?: boolean
}

export function ConfirmModal({
  message,
  confirmText = '확인',
  cancelText = '취소',
  onConfirm,
  isDestructive = false,
  ...props
}: ConfirmModalProps) {
  const handleConfirm = () => {
    onConfirm()
    props.onClose()
  }

  return (
    <Modal {...props} showCloseButton={false}>
      <p className="mb-6 text-center text-sm text-gray-700">{message}</p>
      <div className="flex gap-2">
        <button
          onClick={props.onClose}
          className="flex-1 rounded-md border border-gray-300 py-2 text-sm font-medium hover:bg-gray-50"
        >
          {cancelText}
        </button>
        <button
          onClick={handleConfirm}
          className={cn(
            'flex-1 rounded-md py-2 text-sm font-medium text-white',
            isDestructive ? 'bg-red-600 hover:bg-red-700' : 'bg-black hover:bg-gray-800'
          )}
        >
          {confirmText}
        </button>
      </div>
    </Modal>
  )
}
