import { cn } from '@/lib/utils'

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

/**
 * 로딩 스피너 컴포넌트
 */
export function Spinner({ size = 'md', className }: SpinnerProps) {
  const sizeClasses = {
    sm: 'h-4 w-4 border',
    md: 'h-6 w-6 border-2',
    lg: 'h-8 w-8 border-2',
  }

  return (
    <div
      className={cn(
        'animate-spin rounded-full border-black border-t-transparent',
        sizeClasses[size],
        className
      )}
      role="status"
      aria-label="로딩 중"
    />
  )
}

/**
 * 전체 화면 로딩 컴포넌트
 */
export function FullPageSpinner() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <Spinner size="lg" />
    </div>
  )
}
