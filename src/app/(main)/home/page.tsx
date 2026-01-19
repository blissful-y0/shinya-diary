/**
 * 홈 페이지 (Streak 캘린더)
 */
'use client'

import styled from 'styled-components'
import { theme } from '@/styles'
import { Header, HeaderTitle, Content } from '@/components/layout'
import { Card, Spinner } from '@/components/ui'
import { EmptyState } from '@/components/common'
import { useStreaks } from '@/hooks/useStreaks'
import { useMyGroups } from '@/hooks/useGroups'

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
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

const SectionTitle = styled.h3`
  font-size: ${theme.typography.fontSize.base};
  font-weight: ${theme.typography.fontWeight.semibold};
  color: ${theme.colors.black};
  margin-bottom: ${theme.spacing[3]};
`

const StreakList = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing[3]};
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
  padding: ${theme.spacing[10]} 0;
`

export default function HomePage() {
  const { data: streaksData, isLoading: streaksLoading } = useStreaks()
  const { data: groups, isLoading: groupsLoading } = useMyGroups()

  const isLoading = streaksLoading || groupsLoading

  return (
    <>
      <Header>
        <HeaderTitle>홈</HeaderTitle>
      </Header>

      <Content $hasBottomNav>
        {isLoading ? (
          <LoadingWrapper>
            <Spinner size={32} />
          </LoadingWrapper>
        ) : !groups || groups.length === 0 ? (
          <EmptyState
            title="아직 참여한 그룹이 없어요"
            description="그룹에 참여하고 일기를 작성해보세요"
          />
        ) : (
          <>
            {/* 전체 스트릭 요약 */}
            <StatsGrid>
              <StatCard>
                <StatValue>{streaksData?.stats.totalCurrentStreak ?? 0}</StatValue>
                <StatLabel>현재 스트릭</StatLabel>
              </StatCard>
              <StatCard>
                <StatValue>{streaksData?.stats.totalLongestStreak ?? 0}</StatValue>
                <StatLabel>최장 스트릭</StatLabel>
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
          </>
        )}
      </Content>
    </>
  )
}
