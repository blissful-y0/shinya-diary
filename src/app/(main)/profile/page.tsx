'use client'

import { Settings, LogOut } from 'lucide-react'
import { Header, PageContainer } from '@/components/common'
import { Avatar, Button, Card, CardContent, Spinner } from '@/components/ui'
import { StreakSummary, StreakCard } from '@/components/streak'
import { useAuthContext } from '@/contexts/AuthContext'
import { useStreaks } from '@/hooks/useStreaks'
import { useMyGroups } from '@/hooks/useGroups'

/**
 * 프로필 페이지
 * 사용자 정보 및 스트릭 표시
 */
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
      <Header
        title="프로필"
        rightAction={
          <Button variant="ghost" size="icon" aria-label="설정">
            <Settings className="h-5 w-5" />
          </Button>
        }
      />

      <PageContainer className="py-6">
        {/* 프로필 카드 */}
        <Card className="mb-6">
          <CardContent className="flex items-center gap-4 p-6">
            <Avatar size="xl" fallback={user?.email} />
            <div>
              <h2 className="text-lg font-semibold">{user?.email}</h2>
              <p className="text-sm text-gray-500">
                가입일: {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('ko-KR') : '-'}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* 스트릭 요약 */}
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Spinner size="md" />
          </div>
        ) : (
          <>
            <h3 className="mb-3 font-semibold">나의 기록</h3>
            <StreakSummary
              totalCurrentStreak={streaksData?.stats.totalCurrentStreak ?? 0}
              totalLongestStreak={streaksData?.stats.totalLongestStreak ?? 0}
              activeGroups={streaksData?.stats.activeGroups ?? 0}
              className="mb-6"
            />

            {/* 그룹별 스트릭 */}
            {streaksData && streaksData.data.length > 0 && (
              <>
                <h3 className="mb-3 font-semibold">그룹별 기록</h3>
                <div className="space-y-3 mb-6">
                  {streaksData.data.map((streak) => (
                    <StreakCard
                      key={streak.id}
                      currentStreak={streak.currentStreak}
                      longestStreak={streak.longestStreak}
                      lastEntryDate={streak.lastEntryDate}
                      groupName={streak.group?.name}
                    />
                  ))}
                </div>
              </>
            )}

            {/* 참여 그룹이 없는 경우 */}
            {(!groups || groups.length === 0) && (
              <Card className="mb-6">
                <CardContent className="p-6 text-center">
                  <p className="text-gray-500">
                    아직 참여한 그룹이 없어요.<br />
                    그룹에 참여하고 일기를 작성해보세요!
                  </p>
                </CardContent>
              </Card>
            )}
          </>
        )}

        {/* 로그아웃 버튼 */}
        <Button
          variant="secondary"
          fullWidth
          onClick={handleLogout}
          className="gap-2"
        >
          <LogOut className="h-4 w-4" />
          로그아웃
        </Button>
      </PageContainer>
    </>
  )
}
