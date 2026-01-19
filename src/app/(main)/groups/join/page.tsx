/**
 * 그룹 가입 페이지
 */
'use client'

import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import styled from 'styled-components'
import { ChevronLeft } from 'lucide-react'
import { theme } from '@/styles'
import { Header, HeaderTitle, HeaderLeft, BackButton, Content } from '@/components/layout'
import { Button, Input, Card, CardContent, Spinner } from '@/components/ui'
import { useJoinGroup } from '@/hooks/useGroups'

const Form = styled.form``

const FormCard = styled(Card)`
  margin-bottom: ${theme.spacing[6]};
`

const FormContent = styled(CardContent)`
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing[4]};
  padding: ${theme.spacing[6]};
`

const FormGroup = styled.div``

const Label = styled.label`
  display: block;
  font-size: ${theme.typography.fontSize.sm};
  font-weight: ${theme.typography.fontWeight.medium};
  color: ${theme.colors.black};
  margin-bottom: ${theme.spacing[2]};
`

const Required = styled.span`
  color: ${theme.colors.error};
`

const HelpText = styled.p`
  font-size: ${theme.typography.fontSize.xs};
  color: ${theme.colors.gray[500]};
  margin-top: ${theme.spacing[1]};
`

const ErrorBox = styled.div`
  background-color: ${theme.colors.gray[50]};
  border: 1px solid ${theme.colors.error};
  border-radius: ${theme.borderRadius.md};
  padding: ${theme.spacing[3]};
  margin-bottom: ${theme.spacing[4]};
  font-size: ${theme.typography.fontSize.sm};
  color: ${theme.colors.error};
  text-align: center;
`

const Footer = styled.div`
  margin-top: ${theme.spacing[8]};
  text-align: center;
`

const FooterText = styled.p`
  font-size: ${theme.typography.fontSize.sm};
  color: ${theme.colors.gray[500]};
  margin-bottom: ${theme.spacing[2]};
`

const LoadingWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
`

function JoinGroupContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const joinGroup = useJoinGroup()

  const codeFromUrl = searchParams.get('code') || ''

  const [inviteCode, setInviteCode] = useState(codeFromUrl)
  const [profileName, setProfileName] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!inviteCode.trim()) {
      setError('초대 코드를 입력해주세요')
      return
    }

    if (!profileName.trim()) {
      setError('그룹에서 사용할 닉네임을 입력해주세요')
      return
    }

    try {
      await joinGroup.mutateAsync({
        inviteCode: inviteCode.trim(),
        profileName: profileName.trim(),
      })

      router.push('/groups')
    } catch (err) {
      setError(err instanceof Error ? err.message : '그룹 가입에 실패했습니다')
    }
  }

  return (
    <>
      <Header>
        <HeaderLeft>
          <BackButton onClick={() => router.push('/groups')}>
            <ChevronLeft size={24} />
          </BackButton>
          <HeaderTitle>그룹 참여</HeaderTitle>
        </HeaderLeft>
      </Header>

      <Content $hasBottomNav>
        <Form onSubmit={handleSubmit}>
          <FormCard>
            <FormContent>
              <FormGroup>
                <Label>
                  초대 코드 <Required>*</Required>
                </Label>
                <Input
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  placeholder="8자리 초대 코드 입력"
                  maxLength={9}
                />
                <HelpText>그룹 관리자에게 받은 초대 코드를 입력해주세요</HelpText>
              </FormGroup>

              <FormGroup>
                <Label>
                  그룹 닉네임 <Required>*</Required>
                </Label>
                <Input
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  placeholder="이 그룹에서 사용할 닉네임"
                  maxLength={50}
                />
              </FormGroup>
            </FormContent>
          </FormCard>

          {error && <ErrorBox>{error}</ErrorBox>}

          <Button type="submit" fullWidth isLoading={joinGroup.isPending}>
            그룹 참여하기
          </Button>
        </Form>

        <Footer>
          <FooterText>새 그룹을 만들고 싶으신가요?</FooterText>
          <Button variant="ghost" onClick={() => router.push('/groups/new')}>
            새 그룹 만들기
          </Button>
        </Footer>
      </Content>
    </>
  )
}

export default function JoinGroupPage() {
  return (
    <Suspense
      fallback={
        <LoadingWrapper>
          <Spinner size={32} />
        </LoadingWrapper>
      }
    >
      <JoinGroupContent />
    </Suspense>
  )
}
