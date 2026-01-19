'use client'

import { forwardRef, type ImgHTMLAttributes } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

/**
 * 아바타 스타일 variants
 */
const avatarVariants = cva(
  'relative inline-flex shrink-0 overflow-hidden rounded-full border border-gray-200 bg-gray-100',
  {
    variants: {
      size: {
        xs: 'h-6 w-6',
        sm: 'h-8 w-8',
        md: 'h-10 w-10',
        lg: 'h-12 w-12',
        xl: 'h-16 w-16',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
)

export interface AvatarProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'size'>,
    VariantProps<typeof avatarVariants> {
  fallback?: string
}

/**
 * 아바타 컴포넌트
 * 프로필 이미지 표시용
 */
const Avatar = forwardRef<HTMLImageElement, AvatarProps>(
  ({ className, size, src, alt, fallback, ...props }, ref) => {
    // 이미지가 없을 경우 이니셜 표시
    if (!src) {
      const initial = fallback?.[0]?.toUpperCase() || '?'
      return (
        <div className={cn(avatarVariants({ size, className }))}>
          <span className="flex h-full w-full items-center justify-center text-xs font-medium text-gray-600">
            {initial}
          </span>
        </div>
      )
    }

    return (
      <img
        ref={ref}
        src={src}
        alt={alt || '프로필 이미지'}
        className={cn(avatarVariants({ size, className }), 'object-cover')}
        {...props}
      />
    )
  }
)

Avatar.displayName = 'Avatar'

export { Avatar, avatarVariants }
