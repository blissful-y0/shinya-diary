/**
 * 텍스트에어리어 컴포넌트
 */
'use client'

import { forwardRef, type TextareaHTMLAttributes } from 'react'
import styled from 'styled-components'
import { theme } from '@/styles'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string
}

const Wrapper = styled.div`
  width: 100%;
`

const StyledTextarea = styled.textarea<{ $hasError: boolean }>`
  width: 100%;
  min-height: 120px;
  padding: ${theme.spacing[3]};
  font-size: ${theme.typography.fontSize.base};
  color: ${theme.colors.black};
  background-color: ${theme.colors.white};
  border: 1px solid ${(props) => (props.$hasError ? theme.colors.error : theme.colors.gray[300])};
  border-radius: ${theme.borderRadius.md};
  resize: vertical;
  transition: border-color ${theme.transitions.fast};

  &::placeholder {
    color: ${theme.colors.gray[400]};
  }

  &:focus {
    border-color: ${(props) => (props.$hasError ? theme.colors.error : theme.colors.black)};
  }

  &:disabled {
    background-color: ${theme.colors.gray[100]};
    cursor: not-allowed;
  }
`

const ErrorText = styled.p`
  margin-top: ${theme.spacing[1]};
  font-size: ${theme.typography.fontSize.xs};
  color: ${theme.colors.error};
`

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ error, ...props }, ref) => {
    return (
      <Wrapper>
        <StyledTextarea ref={ref} $hasError={!!error} {...props} />
        {error && <ErrorText>{error}</ErrorText>}
      </Wrapper>
    )
  }
)

Textarea.displayName = 'Textarea'
