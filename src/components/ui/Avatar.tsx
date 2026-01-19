/**
 * 아바타 컴포넌트
 */
'use client'

import styled, { css } from 'styled-components'
import { theme } from '@/styles'

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

interface AvatarProps {
  src?: string | null
  alt?: string
  size?: AvatarSize
  fallback?: string
}

const sizeMap: Record<AvatarSize, string> = {
  xs: '24px',
  sm: '32px',
  md: '40px',
  lg: '48px',
  xl: '64px',
}

const AvatarWrapper = styled.div<{ $size: AvatarSize }>`
  ${(props) => css`
    width: ${sizeMap[props.$size]};
    height: ${sizeMap[props.$size]};
  `}
  border-radius: ${theme.borderRadius.full};
  overflow: hidden;
  background-color: ${theme.colors.gray[200]};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`

const AvatarImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`

const AvatarFallback = styled.span<{ $size: AvatarSize }>`
  font-size: ${(props) => {
    switch (props.$size) {
      case 'xs':
        return '10px'
      case 'sm':
        return '12px'
      case 'md':
        return '14px'
      case 'lg':
        return '16px'
      case 'xl':
        return '20px'
    }
  }};
  font-weight: ${theme.typography.fontWeight.medium};
  color: ${theme.colors.gray[600]};
  text-transform: uppercase;
`

export function Avatar({ src, alt, size = 'md', fallback }: AvatarProps) {
  const initial = fallback?.[0] || '?'

  return (
    <AvatarWrapper $size={size}>
      {src ? (
        <AvatarImage src={src} alt={alt || '프로필'} />
      ) : (
        <AvatarFallback $size={size}>{initial}</AvatarFallback>
      )}
    </AvatarWrapper>
  )
}
