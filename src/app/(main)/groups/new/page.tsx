/**
 * 그룹 생성 페이지
 */
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import styled from 'styled-components'
import { ChevronLeft } from 'lucide-react'
import { theme } from '@/styles'
import { Header, HeaderTitle, HeaderLeft, BackButton, Content } from '@/components/layout'
import { Button, Input, Textarea, Card, CardContent } from '@/components/ui'
import { useCreateGroup } from '@/hooks/useGroups'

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

export default function NewGroupPage() {
  const router = useRouter()
  const createGroup = useCreateGroup()

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [profileName, setProfileName] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!name.trim()) {
      setError('그룹 이름을 입력해주세요')
      return
    }

    if (!profileName.trim()) {
      setError('그룹에서 사용할 닉네임을 입력해주세요')
      return
    }

    try {
      const result = await createGroup.mutateAsync({
        name: name.trim(),
        description: description.trim() || undefined,
        profileName: profileName.trim(),
      })

      router.push(`/groups/${result.publicId}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : '그룹 생성에 실패했습니다')
    }
  }

  return (
    <>
      <Header>
        <HeaderLeft>
          <BackButton onClick={() => router.push('/groups')}>
            <ChevronLeft size={24} />
          </BackButton>
          <HeaderTitle>새 그룹</HeaderTitle>
        </HeaderLeft>
      </Header>

      <Content $hasBottomNav>
        <Form onSubmit={handleSubmit}>
          <FormCard>
            <FormContent>
              <FormGroup>
                <Label>
                  그룹 이름 <Required>*</Required>
                </Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="예: 친한 친구들"
                  maxLength={100}
                />
              </FormGroup>

              <FormGroup>
                <Label>그룹 설명</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="그룹에 대한 간단한 설명을 적어주세요"
                  maxLength={500}
                  style={{ minHeight: '100px' }}
                />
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
                <HelpText>각 그룹마다 다른 닉네임을 사용할 수 있어요</HelpText>
              </FormGroup>
            </FormContent>
          </FormCard>

          {error && <ErrorBox>{error}</ErrorBox>}

          <Button type="submit" fullWidth isLoading={createGroup.isPending}>
            그룹 만들기
          </Button>
        </Form>

        <Footer>
          <FooterText>이미 초대 코드가 있나요?</FooterText>
          <Button variant="ghost" onClick={() => router.push('/groups/join')}>
            초대 코드로 참여하기
          </Button>
        </Footer>
      </Content>
    </>
  )
}
