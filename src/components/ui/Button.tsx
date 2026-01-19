/**
 * 버튼 컴포넌트
 */
'use client'

import { forwardRef, type ButtonHTMLAttributes } from 'react'
import styled, { css } from 'styled-components'
import { theme } from '@/styles'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  isLoading?: boolean
}

const variantStyles = {
  primary: css`
    background-color: ${theme.colors.black};
    color: ${theme.colors.white};

    &:hover:not(:disabled) {
      background-color: ${theme.colors.gray[800]};
    }
  `,
  secondary: css`
    background-color: ${theme.colors.white};
    color: ${theme.colors.black};
    border: 1px solid ${theme.colors.gray[300]};

    &:hover:not(:disabled) {
      background-color: ${theme.colors.gray[50]};
    }
  `,
  ghost: css`
    background-color: transparent;
    color: ${theme.colors.black};

    &:hover:not(:disabled) {
      background-color: ${theme.colors.gray[100]};
    }
  `,
  danger: css`
    background-color: ${theme.colors.error};
    color: ${theme.colors.white};

    &:hover:not(:disabled) {
      opacity: 0.9;
    }
  `,
}

const sizeStyles = {
  sm: css`
    height: 36px;
    padding: 0 12px;
    font-size: ${theme.typography.fontSize.sm};
  `,
  md: css`
    height: 44px;
    padding: 0 16px;
    font-size: ${theme.typography.fontSize.base};
  `,
  lg: css`
    height: 52px;
    padding: 0 24px;
    font-size: ${theme.typography.fontSize.lg};
  `,
}

const StyledButton = styled.button<{
  $variant: ButtonVariant
  $size: ButtonSize
  $fullWidth: boolean
}>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: none;
  border-radius: ${theme.borderRadius.md};
  font-weight: ${theme.typography.fontWeight.medium};
  cursor: pointer;
  transition: all ${theme.transitions.fast};
  width: ${(props) => (props.$fullWidth ? '100%' : 'auto')};

  ${(props) => variantStyles[props.$variant]}
  ${(props) => sizeStyles[props.$size]}

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &:active:not(:disabled) {
    transform: scale(0.98);
  }
`

const Spinner = styled.span`
  width: 16px;
  height: 16px;
  border: 2px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      fullWidth = false,
      isLoading = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <StyledButton
        ref={ref}
        $variant={variant}
        $size={size}
        $fullWidth={fullWidth}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <>
            <Spinner />
            <span>로딩 중...</span>
          </>
        ) : (
          children
        )}
      </StyledButton>
    )
  }
)

Button.displayName = 'Button'
