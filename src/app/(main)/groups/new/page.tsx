'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Header, PageContainer } from '@/components/common'
import { Button, Input, Textarea, Card, CardContent } from '@/components/ui'
import { useCreateGroup } from '@/hooks/useGroups'

/**
 * 그룹 생성 페이지
 */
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

      // 생성된 그룹으로 이동
      router.push(`/groups/${result.publicId}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : '그룹 생성에 실패했습니다')
    }
  }

  return (
    <>
      <Header title="새 그룹" showBack backHref="/groups" />

      <PageContainer className="py-6">
        <form onSubmit={handleSubmit}>
          <Card className="mb-6">
            <CardContent className="space-y-4 p-6">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  그룹 이름 <span className="text-red-500">*</span>
                </label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="예: 친한 친구들"
                  maxLength={100}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  그룹 설명
                </label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="그룹에 대한 간단한 설명을 적어주세요"
                  maxLength={500}
                  className="min-h-[100px]"
                />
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
                <p className="mt-1 text-xs text-gray-500">
                  각 그룹마다 다른 닉네임을 사용할 수 있어요
                </p>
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
            isLoading={createGroup.isPending}
          >
            그룹 만들기
          </Button>
        </form>

        <div className="mt-8 text-center">
          <p className="mb-2 text-sm text-gray-500">이미 초대 코드가 있나요?</p>
          <Button
            variant="link"
            onClick={() => router.push('/groups/join')}
          >
            초대 코드로 참여하기
          </Button>
        </div>
      </PageContainer>
    </>
  )
}
