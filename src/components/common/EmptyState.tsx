/**
 * 빈 상태 컴포넌트
 */
'use client'

import styled from 'styled-components'
import { theme } from '@/styles'

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: ${theme.spacing[10]} ${theme.spacing[4]};
  text-align: center;
`

const Title = styled.h3`
  font-size: ${theme.typography.fontSize.lg};
  font-weight: ${theme.typography.fontWeight.semibold};
  color: ${theme.colors.black};
  margin-bottom: ${theme.spacing[2]};
`

const Description = styled.p`
  font-size: ${theme.typography.fontSize.sm};
  color: ${theme.colors.gray[500]};
`

interface EmptyStateProps {
  title: string
  description?: string
  children?: React.ReactNode
}

export function EmptyState({ title, description, children }: EmptyStateProps) {
  return (
    <Wrapper>
      <Title>{title}</Title>
      {description && <Description>{description}</Description>}
      {children}
    </Wrapper>
  )
}
