/**
 * 컨테이너 컴포넌트
 * 모든 콘텐츠를 중앙 정렬하고 최대 너비 제한
 */
'use client'

import styled from 'styled-components'
import { theme, media } from '@/styles'

// 전체 화면을 감싸는 래퍼 (중앙 정렬용)
export const PageWrapper = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  background-color: ${theme.colors.gray[50]};

  ${media.tablet} {
    background-color: ${theme.colors.gray[100]};
  }
`

// 콘텐츠 컨테이너 (중앙 정렬, 최대 너비 제한)
export const Container = styled.div`
  width: 100%;
  max-width: ${theme.layout.maxWidth};
  min-height: 100vh;
  background-color: ${theme.colors.white};
  position: relative;

  ${media.tablet} {
    box-shadow: ${theme.shadows.lg};
  }
`

// 콘텐츠 영역 (패딩 적용, 하단 네비게이션 고려)
export const Content = styled.main<{ $hasBottomNav?: boolean }>`
  padding: ${theme.spacing[4]};
  padding-bottom: ${(props) => (props.$hasBottomNav ? '80px' : theme.spacing[4])};
`

// 스크롤 가능한 콘텐츠 영역
export const ScrollContent = styled.div<{ $hasBottomNav?: boolean }>`
  flex: 1;
  overflow-y: auto;
  padding: ${theme.spacing[4]};
  padding-bottom: ${(props) => (props.$hasBottomNav ? '80px' : theme.spacing[4])};
`
