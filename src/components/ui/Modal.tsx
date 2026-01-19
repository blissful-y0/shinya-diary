/**
 * 모달 컴포넌트 (Radix UI 기반)
 */
'use client'

import * as Dialog from '@radix-ui/react-dialog'
import styled from 'styled-components'
import { X } from 'lucide-react'
import { theme } from '@/styles'

const Overlay = styled(Dialog.Overlay)`
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: ${theme.zIndex.modal};
`

const Content = styled(Dialog.Content)`
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: calc(100% - 32px);
  max-width: 400px;
  max-height: 85vh;
  background-color: ${theme.colors.white};
  border-radius: ${theme.borderRadius.lg};
  padding: ${theme.spacing[6]};
  z-index: ${theme.zIndex.modal};
  overflow-y: auto;

  &:focus {
    outline: none;
  }
`

const CloseButton = styled.button`
  position: absolute;
  top: ${theme.spacing[4]};
  right: ${theme.spacing[4]};
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: ${theme.borderRadius.full};
  color: ${theme.colors.gray[500]};
  transition: all ${theme.transitions.fast};

  &:hover {
    background-color: ${theme.colors.gray[100]};
    color: ${theme.colors.black};
  }
`

const Title = styled(Dialog.Title)`
  font-size: ${theme.typography.fontSize.lg};
  font-weight: ${theme.typography.fontWeight.semibold};
  color: ${theme.colors.black};
  margin-bottom: ${theme.spacing[4]};
`

const Description = styled(Dialog.Description)`
  font-size: ${theme.typography.fontSize.sm};
  color: ${theme.colors.gray[500]};
  margin-bottom: ${theme.spacing[4]};
`

interface ModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: string
  description?: string
  children: React.ReactNode
  showClose?: boolean
}

export function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
  showClose = true,
}: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Overlay />
        <Content>
          {showClose && (
            <Dialog.Close asChild>
              <CloseButton>
                <X size={20} />
              </CloseButton>
            </Dialog.Close>
          )}
          {title && <Title>{title}</Title>}
          {description && <Description>{description}</Description>}
          {children}
        </Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export const ModalTrigger = Dialog.Trigger
export const ModalClose = Dialog.Close
