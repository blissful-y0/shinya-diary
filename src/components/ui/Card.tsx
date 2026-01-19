/**
 * 카드 컴포넌트
 */
'use client'

import styled from 'styled-components'
import { theme } from '@/styles'

export const Card = styled.div`
  background-color: ${theme.colors.white};
  border: 1px solid ${theme.colors.gray[200]};
  border-radius: ${theme.borderRadius.lg};
`

export const CardHeader = styled.div`
  display: flex;
  align-items: center;
  gap: ${theme.spacing[3]};
  padding: ${theme.spacing[4]};
`

export const CardTitle = styled.h3`
  font-size: ${theme.typography.fontSize.base};
  font-weight: ${theme.typography.fontWeight.semibold};
  color: ${theme.colors.black};
`

export const CardDescription = styled.p`
  font-size: ${theme.typography.fontSize.sm};
  color: ${theme.colors.gray[500]};
`

export const CardContent = styled.div`
  padding: ${theme.spacing[4]};
  padding-top: 0;
`

export const CardFooter = styled.div`
  display: flex;
  align-items: center;
  padding: ${theme.spacing[4]};
  border-top: 1px solid ${theme.colors.gray[100]};
`
