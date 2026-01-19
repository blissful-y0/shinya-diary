'use client'

import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Header, PageContainer } from '@/components/common'
import { Button, Input, Card, CardContent } from '@/components/ui'
import { useJoinGroup } from '@/hooks/useGroups'

/**
 * 그룹 가입 내부 컴포넌트
 */
function JoinGroupContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const joinGroup = useJoinGroup()

  // URL에서 초대 코드 가져오기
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

      // 그룹 목록으로 이동
      router.push('/groups')
    } catch (err) {
      setError(err instanceof Error ? err.message : '그룹 가입에 실패했습니다')
    }
  }

  return (
    <>
      <Header title="그룹 참여" showBack backHref="/groups" />

      <PageContainer className="py-6">
        <form onSubmit={handleSubmit}>
          <Card className="mb-6">
            <CardContent className="space-y-4 p-6">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  초대 코드 <span className="text-red-500">*</span>
                </label>
                <Input
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  placeholder="8자리 초대 코드 입력"
                  maxLength={9} // 하이픈 포함
                />
                <p className="mt-1 text-xs text-gray-500">
                  그룹 관리자에게 받은 초대 코드를 입력해주세요
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  그룹 닉네임 <span className="text-red-500">*</span>
                </label>
                <Input
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  placeholder="이 그룹에서 사용할 닉네임"
                  maxLength={50}
                />
              </div>
            </CardContent>
          </Card>

          {error && (
            <div className="mb-4 rounded-md bg-red-50 p-3 text-center text-sm text-red-600">
              {error}
            </div>
          )}

          <Button
            type="submit"
            fullWidth
            isLoading={joinGroup.isPending}
          >
            그룹 참여하기
          </Button>
        </form>

        <div className="mt-8 text-center">
          <p className="mb-2 text-sm text-gray-500">새 그룹을 만들고 싶으신가요?</p>
          <Button
            variant="link"
            onClick={() => router.push('/groups/new')}
          >
            새 그룹 만들기
          </Button>
        </div>
      </PageContainer>
    </>
  )
}

/**
 * 그룹 가입 페이지
 */
export default function JoinGroupPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-2 border-black border-t-transparent" /></div>}>
      <JoinGroupContent />
    </Suspense>
  )
}
