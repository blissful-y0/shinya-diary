/**
 * 프로필 페이지
 */
'use client'

import styled from 'styled-components'
import { LogOut } from 'lucide-react'
import { theme } from '@/styles'
import { Header, HeaderTitle, Content } from '@/components/layout'
import { Button, Avatar, Card, Spinner } from '@/components/ui'
import { useAuthContext } from '@/contexts/AuthContext'
import { useStreaks } from '@/hooks/useStreaks'
import { useMyGroups } from '@/hooks/useGroups'

const ProfileCard = styled(Card)`
  display: flex;
  align-items: center;
  gap: ${theme.spacing[4]};
  padding: ${theme.spacing[6]};
  margin-bottom: ${theme.spacing[6]};
`

const ProfileInfo = styled.div``

const ProfileName = styled.h2`
  font-size: ${theme.typography.fontSize.lg};
  font-weight: ${theme.typography.fontWeight.semibold};
  color: ${theme.colors.black};
`

const ProfileMeta = styled.p`
  font-size: ${theme.typography.fontSize.sm};
  color: ${theme.colors.gray[500]};
  margin-top: 2px;
`

const SectionTitle = styled.h3`
  font-size: ${theme.typography.fontSize.base};
  font-weight: ${theme.typography.fontWeight.semibold};
  color: ${theme.colors.black};
  margin-bottom: ${theme.spacing[3]};
`

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: ${theme.spacing[3]};
  margin-bottom: ${theme.spacing[6]};
`

const StatCard = styled(Card)`
  padding: ${theme.spacing[4]};
  text-align: center;
`

const StatValue = styled.div`
  font-size: ${theme.typography.fontSize['2xl']};
  font-weight: ${theme.typography.fontWeight.bold};
  color: ${theme.colors.black};
`

const StatLabel = styled.div`
  font-size: ${theme.typography.fontSize.xs};
  color: ${theme.colors.gray[500]};
  margin-top: 2px;
`

const StreakList = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing[3]};
  margin-bottom: ${theme.spacing[6]};
`

const StreakCard = styled(Card)`
  padding: ${theme.spacing[4]};
`

const StreakHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${theme.spacing[2]};
`

const StreakGroupName = styled.span`
  font-weight: ${theme.typography.fontWeight.medium};
  color: ${theme.colors.black};
`

const StreakValue = styled.span`
  font-size: ${theme.typography.fontSize.lg};
  font-weight: ${theme.typography.fontWeight.bold};
  color: ${theme.colors.black};
`

const StreakMeta = styled.div`
  font-size: ${theme.typography.fontSize.sm};
  color: ${theme.colors.gray[500]};
`

const LoadingWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: ${theme.spacing[8]} 0;
`

const LogoutButton = styled(Button)`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${theme.spacing[2]};
`

const EmptyCard = styled(Card)`
  padding: ${theme.spacing[6]};
  text-align: center;
  color: ${theme.colors.gray[500]};
  margin-bottom: ${theme.spacing[6]};
`

export default function ProfilePage() {
  const { user, signOut } = useAuthContext()
  const { data: streaksData, isLoading: streaksLoading } = useStreaks()
  const { data: groups, isLoading: groupsLoading } = useMyGroups()

  const handleLogout = async () => {
    try {
      await signOut()
    } catch (error) {
      console.error('로그아웃 실패:', error)
    }
  }

  const isLoading = streaksLoading || groupsLoading

  return (
    <>
      <Header>
        <HeaderTitle>프로필</HeaderTitle>
      </Header>

      <Content $hasBottomNav>
        {/* 프로필 카드 */}
        <ProfileCard>
          <Avatar size="xl" fallback={user?.email} />
          <ProfileInfo>
            <ProfileName>{user?.email}</ProfileName>
            <ProfileMeta>
              가입일: {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('ko-KR') : '-'}
            </ProfileMeta>
          </ProfileInfo>
        </ProfileCard>

        {isLoading ? (
          <LoadingWrapper>
            <Spinner size={32} />
          </LoadingWrapper>
        ) : (
          <>
            {/* 스트릭 요약 */}
            <SectionTitle>나의 기록</SectionTitle>
            <StatsGrid>
              <StatCard>
                <StatValue>{streaksData?.stats.totalCurrentStreak ?? 0}</StatValue>
                <StatLabel>현재 스트릭</StatLabel>
              </StatCard>
              <StatCard>
                <StatValue>{streaksData?.stats.totalLongestStreak ?? 0}</StatValue>
                <StatLabel>최장 스트릭</StatLabel>
              </StatCard>
              <StatCard>
                <StatValue>{streaksData?.stats.activeGroups ?? 0}</StatValue>
                <StatLabel>활성 그룹</StatLabel>
              </StatCard>
            </StatsGrid>

            {/* 그룹별 스트릭 */}
            {streaksData && streaksData.data.length > 0 && (
              <>
                <SectionTitle>그룹별 기록</SectionTitle>
                <StreakList>
                  {streaksData.data.map((streak) => (
                    <StreakCard key={streak.id}>
                      <StreakHeader>
                        <StreakGroupName>{streak.group?.name ?? '알 수 없음'}</StreakGroupName>
                        <StreakValue>{streak.currentStreak}일</StreakValue>
                      </StreakHeader>
                      <StreakMeta>
                        최장 {streak.longestStreak}일 · 마지막 작성: {streak.lastEntryDate ?? '-'}
                      </StreakMeta>
                    </StreakCard>
                  ))}
                </StreakList>
              </>
            )}

            {/* 참여 그룹이 없는 경우 */}
            {(!groups || groups.length === 0) && (
              <EmptyCard>
                아직 참여한 그룹이 없어요.<br />
                그룹에 참여하고 일기를 작성해보세요!
              </EmptyCard>
            )}
          </>
        )}

        {/* 로그아웃 버튼 */}
        <LogoutButton variant="secondary" fullWidth onClick={handleLogout}>
          <LogOut size={16} />
          로그아웃
        </LogoutButton>
      </Content>
    </>
  )
}
