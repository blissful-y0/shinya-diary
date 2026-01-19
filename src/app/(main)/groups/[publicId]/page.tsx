/**
 * 그룹 상세 페이지
 */
'use client'

import { useState, use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import styled from 'styled-components'
import { Settings, PenLine, Users, Copy, Check, ChevronLeft } from 'lucide-react'
import { theme } from '@/styles'
import { Header, HeaderTitle, HeaderLeft, HeaderRight, BackButton, Content } from '@/components/layout'
import { Button, Avatar, Card, Spinner, Modal } from '@/components/ui'
import { EmptyState } from '@/components/common'
import { useGroup } from '@/hooks/useGroups'
import { useDiaries, useDeleteDiary } from '@/hooks/useDiaries'
import { formatCode } from '@/lib/utils'

interface PageProps {
  params: Promise<{ publicId: string }>
}

const GroupHeader = styled.div`
  border-bottom: 1px solid ${theme.colors.gray[100]};
  padding: ${theme.spacing[4]} 0;
`

const GroupInfo = styled.div`
  display: flex;
  align-items: center;
  gap: ${theme.spacing[3]};
`

const GroupMeta = styled.div`
  flex: 1;
`

const GroupName = styled.h2`
  font-size: ${theme.typography.fontSize.base};
  font-weight: ${theme.typography.fontWeight.semibold};
  color: ${theme.colors.black};
`

const GroupRole = styled.p`
  font-size: ${theme.typography.fontSize.sm};
  color: ${theme.colors.gray[500]};
  margin-top: 2px;
`

const GroupDesc = styled.p`
  font-size: ${theme.typography.fontSize.sm};
  color: ${theme.colors.gray[600]};
  margin-top: ${theme.spacing[3]};
`

const WritePrompt = styled.div`
  border-bottom: 1px solid ${theme.colors.gray[100]};
  padding: ${theme.spacing[4]} 0;
`

const WritePromptBox = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: ${theme.colors.gray[50]};
  border-radius: ${theme.borderRadius.lg};
  padding: ${theme.spacing[4]};
`

const WritePromptText = styled.div``

const WritePromptTitle = styled.p`
  font-weight: ${theme.typography.fontWeight.medium};
  color: ${theme.colors.black};
`

const WritePromptDesc = styled.p`
  font-size: ${theme.typography.fontSize.sm};
  color: ${theme.colors.gray[500]};
  margin-top: 2px;
`

const DiaryList = styled.div`
  display: flex;
  flex-direction: column;
`

const DiaryItem = styled.div`
  padding: ${theme.spacing[4]} 0;
  border-bottom: 1px solid ${theme.colors.gray[100]};

  &:last-child {
    border-bottom: none;
  }
`

const DiaryHeader = styled.div`
  display: flex;
  align-items: center;
  gap: ${theme.spacing[3]};
  margin-bottom: ${theme.spacing[3]};
`

const DiaryAuthor = styled.span`
  font-weight: ${theme.typography.fontWeight.medium};
  color: ${theme.colors.black};
`

const DiaryTime = styled.span`
  font-size: ${theme.typography.fontSize.sm};
  color: ${theme.colors.gray[500]};
`

const DiaryContent = styled.p`
  font-size: ${theme.typography.fontSize.base};
  color: ${theme.colors.black};
  line-height: 1.6;
  white-space: pre-wrap;
`

const DiaryLocked = styled.div`
  padding: ${theme.spacing[4]};
  background-color: ${theme.colors.gray[50]};
  border-radius: ${theme.borderRadius.md};
  text-align: center;
  color: ${theme.colors.gray[500]};
  font-size: ${theme.typography.fontSize.sm};
`

const FloatingButton = styled.div`
  position: fixed;
  bottom: 80px;
  right: 16px;
  z-index: 40;
`

const FAB = styled(Button)`
  width: 56px;
  height: 56px;
  border-radius: ${theme.borderRadius.full};
  box-shadow: ${theme.shadows.lg};
`

const LoadingWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: ${theme.spacing[10]} 0;
`

const IconButton = styled.button`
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
`

const MemberList = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing[3]};
`

const MemberItem = styled.div`
  display: flex;
  align-items: center;
  gap: ${theme.spacing[3]};
`

const MemberInfo = styled.div`
  flex: 1;
`

const MemberName = styled.p`
  font-weight: ${theme.typography.fontWeight.medium};
  color: ${theme.colors.black};
`

const MemberRole = styled.p`
  font-size: ${theme.typography.fontSize.xs};
  color: ${theme.colors.gray[500]};
`

const StreakBadge = styled.span`
  font-size: ${theme.typography.fontSize.xs};
  color: ${theme.colors.gray[600]};
  background-color: ${theme.colors.gray[100]};
  padding: 2px 6px;
  border-radius: ${theme.borderRadius.full};
`

const InviteCode = styled.div`
  display: flex;
  align-items: center;
  gap: ${theme.spacing[2]};
`

const InviteCodeBox = styled.div`
  flex: 1;
  background-color: ${theme.colors.gray[100]};
  border-radius: ${theme.borderRadius.lg};
  padding: ${theme.spacing[3]} ${theme.spacing[4]};
  text-align: center;
  font-family: monospace;
  font-size: ${theme.typography.fontSize.lg};
  font-weight: ${theme.typography.fontWeight.semibold};
  letter-spacing: 2px;
`

const ModalText = styled.p`
  font-size: ${theme.typography.fontSize.sm};
  color: ${theme.colors.gray[600]};
  margin-bottom: ${theme.spacing[4]};
`

const ModalFooter = styled.p`
  font-size: ${theme.typography.fontSize.xs};
  color: ${theme.colors.gray[500]};
  text-align: center;
  margin-top: ${theme.spacing[4]};
`

export default function GroupDetailPage({ params }: PageProps) {
  const { publicId } = use(params)
  const router = useRouter()

  const { data: group, isLoading: groupLoading, error: groupError } = useGroup(publicId)
  const { data: diariesData, isLoading: diariesLoading } = useDiaries(group?.id ?? null)
  const deleteDiary = useDeleteDiary()

  const [showMembersModal, setShowMembersModal] = useState(false)
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [copiedInvite, setCopiedInvite] = useState(false)

  const handleCopyInvite = async () => {
    if (!group) return
    try {
      await navigator.clipboard.writeText(formatCode(group.inviteCode))
      setCopiedInvite(true)
      setTimeout(() => setCopiedInvite(false), 2000)
    } catch {
      // ignore
    }
  }

  const handleDeleteDiary = (diaryId: string) => {
    if (confirm('정말 이 일기를 삭제할까요?')) {
      deleteDiary.mutate(diaryId)
    }
  }

  if (groupLoading) {
    return (
      <>
        <Header>
          <HeaderLeft>
            <BackButton onClick={() => router.back()}>
              <ChevronLeft size={24} />
            </BackButton>
          </HeaderLeft>
        </Header>
        <Content $hasBottomNav>
          <LoadingWrapper>
            <Spinner size={32} />
          </LoadingWrapper>
        </Content>
      </>
    )
  }

  if (groupError || !group) {
    return (
      <>
        <Header>
          <HeaderLeft>
            <BackButton onClick={() => router.back()}>
              <ChevronLeft size={24} />
            </BackButton>
          </HeaderLeft>
        </Header>
        <Content $hasBottomNav>
          <EmptyState
            title="그룹을 찾을 수 없어요"
            description={groupError instanceof Error ? groupError.message : '잘못된 접근입니다'}
          >
            <Link href="/groups">
              <Button>그룹 목록으로</Button>
            </Link>
          </EmptyState>
        </Content>
      </>
    )
  }

  const diaries = diariesData?.data ?? []
  const canViewOthers = diariesData?.meta?.canViewOthers ?? false
  const hasWrittenToday = diariesData?.meta?.hasWrittenToday ?? false

  return (
    <>
      <Header>
        <HeaderLeft>
          <BackButton onClick={() => router.back()}>
            <ChevronLeft size={24} />
          </BackButton>
          <HeaderTitle>{group.name}</HeaderTitle>
        </HeaderLeft>
        <HeaderRight>
          <IconButton onClick={() => setShowMembersModal(true)} aria-label="멤버 보기">
            <Users size={20} />
          </IconButton>
          <IconButton onClick={() => setShowInviteModal(true)} aria-label="초대하기">
            <Settings size={20} />
          </IconButton>
        </HeaderRight>
      </Header>

      <Content $hasBottomNav>
        <GroupHeader>
          <GroupInfo>
            <Avatar size="lg" src={group.membership.profileImageUrl} fallback={group.name} />
            <GroupMeta>
              <GroupName>{group.name}</GroupName>
              <GroupRole>
                {group.membership.profileName} ({group.membership.role === 'owner' ? '그룹장' : '멤버'})
              </GroupRole>
            </GroupMeta>
          </GroupInfo>
          {group.description && <GroupDesc>{group.description}</GroupDesc>}
        </GroupHeader>

        {!hasWrittenToday && (
          <WritePrompt>
            <WritePromptBox>
              <WritePromptText>
                <WritePromptTitle>오늘의 일기를 작성해보세요</WritePromptTitle>
                <WritePromptDesc>일기를 작성하면 다른 멤버의 일기를 볼 수 있어요</WritePromptDesc>
              </WritePromptText>
              <Link href={`/groups/${publicId}/write`}>
                <Button size="sm">작성하기</Button>
              </Link>
            </WritePromptBox>
          </WritePrompt>
        )}

        {diariesLoading ? (
          <LoadingWrapper>
            <Spinner size={32} />
          </LoadingWrapper>
        ) : diaries.length === 0 ? (
          <EmptyState title="아직 작성된 일기가 없어요" description="첫 번째 일기를 작성해보세요">
            <Link href={`/groups/${publicId}/write`}>
              <Button>일기 작성하기</Button>
            </Link>
          </EmptyState>
        ) : (
          <DiaryList>
            {diaries.map((diary) => (
              <DiaryItem key={diary.id}>
                <DiaryHeader>
                  <Avatar size="sm" src={diary.author?.profile_image_url} fallback={diary.author?.profile_name} />
                  <DiaryAuthor>{diary.author?.profile_name}</DiaryAuthor>
                  <DiaryTime>{diary.createdAt}</DiaryTime>
                </DiaryHeader>
                {canViewOthers || diary.isMine ? (
                  <DiaryContent>{diary.content}</DiaryContent>
                ) : (
                  <DiaryLocked>오늘 일기를 작성하면 볼 수 있어요</DiaryLocked>
                )}
              </DiaryItem>
            ))}
          </DiaryList>
        )}
      </Content>

      <FloatingButton>
        <Link href={`/groups/${publicId}/write`}>
          <FAB aria-label="일기 작성">
            <PenLine size={24} />
          </FAB>
        </Link>
      </FloatingButton>

      {/* 멤버 모달 */}
      <Modal open={showMembersModal} onOpenChange={setShowMembersModal} title="멤버">
        <MemberList>
          {group.members.map((member) => (
            <MemberItem key={member.id}>
              <Avatar size="md" src={member.profileImageUrl} fallback={member.profileName} />
              <MemberInfo>
                <MemberName>
                  {member.profileName} <StreakBadge>{member.currentStreak ?? 0}일</StreakBadge>
                </MemberName>
                <MemberRole>{member.role === 'owner' ? '그룹장' : '멤버'}</MemberRole>
              </MemberInfo>
            </MemberItem>
          ))}
        </MemberList>
      </Modal>

      {/* 초대 모달 */}
      <Modal open={showInviteModal} onOpenChange={setShowInviteModal} title="그룹 초대">
        <ModalText>아래 초대 코드를 공유하여 친구를 초대하세요</ModalText>
        <InviteCode>
          <InviteCodeBox>{formatCode(group.inviteCode)}</InviteCodeBox>
          <Button variant="secondary" onClick={handleCopyInvite}>
            {copiedInvite ? <Check size={20} /> : <Copy size={20} />}
          </Button>
        </InviteCode>
        <ModalFooter>최대 {group.maxMembers}명까지 참여할 수 있어요</ModalFooter>
      </Modal>
    </>
  )
}
