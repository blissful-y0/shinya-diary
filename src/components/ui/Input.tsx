/**
 * 인풋 컴포넌트
 */
'use client'

import { forwardRef, type InputHTMLAttributes } from 'react'
import styled from 'styled-components'
import { theme } from '@/styles'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string
}

const Wrapper = styled.div`
  width: 100%;
`

const StyledInput = styled.input<{ $hasError: boolean }>`
  width: 100%;
  height: 44px;
  padding: 0 ${theme.spacing[3]};
  font-size: ${theme.typography.fontSize.base};
  color: ${theme.colors.black};
  background-color: ${theme.colors.white};
  border: 1px solid ${(props) => (props.$hasError ? theme.colors.error : theme.colors.gray[300])};
  border-radius: ${theme.borderRadius.md};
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

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ error, ...props }, ref) => {
    return (
      <Wrapper>
        <StyledInput ref={ref} $hasError={!!error} {...props} />
        {error && <ErrorText>{error}</ErrorText>}
      </Wrapper>
    )
  }
)

Input.displayName = 'Input'
