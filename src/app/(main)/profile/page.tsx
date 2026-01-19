'use client'

import { Settings, LogOut } from 'lucide-react'
import { Header, PageContainer } from '@/components/common'
import { Avatar, Button, Card, CardContent } from '@/components/ui'
import { useAuthContext } from '@/contexts/AuthContext'

/**
 * 프로필 페이지
 * 사용자 정보 및 스트릭 표시
 */
export default function ProfilePage() {
  const { user, signOut } = useAuthContext()

  const handleLogout = async () => {
    try {
      await signOut()
    } catch (error) {
      console.error('로그아웃 실패:', error)
    }
  }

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
        <Card className="mb-6">
          <CardContent className="p-6">
            <h3 className="mb-4 font-semibold">나의 기록</h3>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold">0</div>
                <div className="text-xs text-gray-500">참여 그룹</div>
              </div>
              <div>
                <div className="text-2xl font-bold">0</div>
                <div className="text-xs text-gray-500">작성한 일기</div>
              </div>
              <div>
                <div className="text-2xl font-bold">0</div>
                <div className="text-xs text-gray-500">최장 연속</div>
              </div>
            </div>
          </CardContent>
        </Card>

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
