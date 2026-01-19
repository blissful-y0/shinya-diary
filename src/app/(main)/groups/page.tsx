/**
 * 그룹 목록 페이지
 */
'use client'

import Link from 'next/link'
import styled from 'styled-components'
import { Plus, ChevronRight } from 'lucide-react'
import { theme } from '@/styles'
import { Header, HeaderTitle, HeaderRight } from '@/components/layout'
import { Content } from '@/components/layout'
import { Button, Card, Avatar, Spinner } from '@/components/ui'
import { EmptyState } from '@/components/common'
import { useMyGroups } from '@/hooks/useGroups'

const GroupList = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing[3]};
`

const GroupCard = styled(Card)`
  display: flex;
  align-items: center;
  gap: ${theme.spacing[4]};
  padding: ${theme.spacing[4]};
  transition: background-color ${theme.transitions.fast};

  &:active {
    background-color: ${theme.colors.gray[50]};
  }
`

const GroupInfo = styled.div`
  flex: 1;
  min-width: 0;
`

const GroupName = styled.h3`
  font-size: ${theme.typography.fontSize.base};
  font-weight: ${theme.typography.fontWeight.semibold};
  color: ${theme.colors.black};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`

const GroupMeta = styled.p`
  font-size: ${theme.typography.fontSize.sm};
  color: ${theme.colors.gray[500]};
  margin-top: 2px;
`

const LoadingWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: ${theme.spacing[10]} 0;
`

const ButtonGroup = styled.div`
  display: flex;
  gap: ${theme.spacing[2]};
  margin-top: ${theme.spacing[4]};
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

export default function GroupsPage() {
  const { data: groups, isLoading, error } = useMyGroups()

  return (
    <>
      <Header>
        <HeaderTitle>그룹</HeaderTitle>
        <HeaderRight>
          <Link href="/groups/new">
            <IconButton aria-label="그룹 만들기">
              <Plus size={24} />
            </IconButton>
          </Link>
        </HeaderRight>
      </Header>

      <Content $hasBottomNav>
        {isLoading ? (
          <LoadingWrapper>
            <Spinner size={32} />
          </LoadingWrapper>
        ) : error ? (
          <EmptyState
            title="오류가 발생했습니다"
            description={error instanceof Error ? error.message : '그룹 목록을 불러오는데 실패했습니다'}
          />
        ) : !groups || groups.length === 0 ? (
          <EmptyState
            title="아직 참여 중인 그룹이 없어요"
            description="새 그룹을 만들거나 초대 링크로 그룹에 참여해보세요"
          >
            <ButtonGroup>
              <Link href="/groups/new">
                <Button>첫 그룹 만들기</Button>
              </Link>
              <Link href="/groups/join">
                <Button variant="secondary">초대 코드로 참여</Button>
              </Link>
            </ButtonGroup>
          </EmptyState>
        ) : (
          <>
            <GroupList>
              {groups.map((group) => (
                <Link key={group.id} href={`/groups/${group.publicId}`}>
                  <GroupCard>
                    <Avatar
                      size="lg"
                      src={group.membership.profileImageUrl}
                      fallback={group.name}
                    />
                    <GroupInfo>
                      <GroupName>{group.name}</GroupName>
                      <GroupMeta>
                        {group.membership.profileName} · {group.membership.role === 'owner' ? '그룹장' : '멤버'}
                      </GroupMeta>
                    </GroupInfo>
                    <ChevronRight size={20} color={theme.colors.gray[400]} />
                  </GroupCard>
                </Link>
              ))}
            </GroupList>

            <ButtonGroup>
              <Link href="/groups/new" style={{ flex: 1 }}>
                <Button variant="secondary" fullWidth>
                  새 그룹 만들기
                </Button>
              </Link>
              <Link href="/groups/join" style={{ flex: 1 }}>
                <Button variant="secondary" fullWidth>
                  코드로 참여
                </Button>
              </Link>
            </ButtonGroup>
          </>
        )}
      </Content>
    </>
  )
}
