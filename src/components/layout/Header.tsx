/**
 * 헤더 컴포넌트
 */
'use client'

import styled from 'styled-components'
import { theme } from '@/styles'

export const Header = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 56px;
  padding: 0 ${theme.spacing[4]};
  background-color: ${theme.colors.white};
  border-bottom: 1px solid ${theme.colors.gray[200]};
  position: sticky;
  top: 0;
  z-index: ${theme.zIndex.nav};
`

export const HeaderTitle = styled.h1`
  font-size: ${theme.typography.fontSize.lg};
  font-weight: ${theme.typography.fontWeight.semibold};
  color: ${theme.colors.black};
`

export const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: ${theme.spacing[2]};
`

export const HeaderRight = styled.div`
  display: flex;
  align-items: center;
  gap: ${theme.spacing[2]};
`

// 뒤로가기 버튼
export const BackButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: ${theme.borderRadius.full};
  transition: background-color ${theme.transitions.fast};

  &:hover {
    background-color: ${theme.colors.gray[100]};
  }

  &:active {
    background-color: ${theme.colors.gray[200]};
  }
`
