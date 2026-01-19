/**
 * 스피너 컴포넌트
 */
'use client'

import styled, { keyframes } from 'styled-components'
import { theme } from '@/styles'

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`

const SpinnerWrapper = styled.div<{ $size: number }>`
  width: ${(props) => props.$size}px;
  height: ${(props) => props.$size}px;
  border: 2px solid ${theme.colors.gray[200]};
  border-top-color: ${theme.colors.black};
  border-radius: 50%;
  animation: ${spin} 0.6s linear infinite;
`

interface SpinnerProps {
  size?: number
}

export function Spinner({ size = 24 }: SpinnerProps) {
  return <SpinnerWrapper $size={size} />
}

// 전체 화면 로딩
const FullScreenWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
`

export function FullScreenSpinner() {
  return (
    <FullScreenWrapper>
      <Spinner size={32} />
    </FullScreenWrapper>
  )
}
