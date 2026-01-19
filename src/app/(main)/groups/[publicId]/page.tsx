'use client'

import { useState } from 'react'
import { use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Settings,
  PenLine,
  Users,
  Copy,
  Check,
} from 'lucide-react'
import { Header, PageContainer, EmptyState } from '@/components/common'
import { Button, Avatar, Spinner, Modal } from '@/components/ui'
import { DiaryCard, DiaryDetailModal } from '@/components/diary'
import { StreakBadge } from '@/components/streak'
import { useGroup } from '@/hooks/useGroups'
import { useDiaries, useDeleteDiary } from '@/hooks/useDiaries'
import { formatCode } from '@/lib/utils'

interface PageProps {
  params: Promise<{ publicId: string }>
}

/**
 * 그룹 상세 페이지
 * 그룹 정보 및 일기 피드 표시
 */
export default function GroupDetailPage({ params }: PageProps) {
  const { publicId } = use(params)
  const router = useRouter()

  const { data: group, isLoading: groupLoading, error: groupError } = useGroup(publicId)
  const { data: diariesData, isLoading: diariesLoading } = useDiaries(group?.id ?? null)
  const deleteDiary = useDeleteDiary()

  const [showMembersModal, setShowMembersModal] = useState(false)
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [copiedInvite, setCopiedInvite] = useState(false)
  const [selectedDiaryId, setSelectedDiaryId] = useState<string | null>(null)

  // 초대 코드 복사
  const handleCopyInvite = async () => {
    if (!group) return
    try {
      await navigator.clipboard.writeText(formatCode(group.inviteCode))
      setCopiedInvite(true)
      setTimeout(() => setCopiedInvite(false), 2000)
    } catch {
      // 클립보드 복사 실패 시 무시
    }
  }

  // 일기 삭제
  const handleDeleteDiary = (diaryId: string) => {
    if (confirm('정말 이 일기를 삭제할까요?')) {
      deleteDiary.mutate(diaryId)
    }
  }

  // 로딩 상태
  if (groupLoading) {
    return (
      <>
        <Header showBack onBack={() => router.back()} />
        <PageContainer>
          <div className="flex items-center justify-center py-16">
            <Spinner size="lg" />
          </div>
        </PageContainer>
      </>
    )
  }

  // 에러 상태
  if (groupError || !group) {
    return (
      <>
        <Header showBack onBack={() => router.back()} />
        <PageContainer>
          <EmptyState
            title="그룹을 찾을 수 없어요"
            description={groupError instanceof Error ? groupError.message : '잘못된 접근입니다'}
            action={
              <Link href="/groups">
                <Button>그룹 목록으로</Button>
              </Link>
            }
          />
        </PageContainer>
      </>
    )
  }

  const diaries = diariesData?.data ?? []
  const canViewOthers = diariesData?.meta?.canViewOthers ?? false
  const hasWrittenToday = diariesData?.meta?.hasWrittenToday ?? false

  return (
    <>
      <Header
        title={group.name}
        showBack
        onBack={() => router.back()}
        rightAction={
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowMembersModal(true)}
              aria-label="멤버 보기"
            >
              <Users className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowInviteModal(true)}
              aria-label="초대하기"
            >
              <Settings className="h-5 w-5" />
            </Button>
          </div>
        }
      />

      <PageContainer className="pb-24">
        {/* 그룹 정보 헤더 */}
        <div className="border-b border-gray-100 py-4">
          <div className="flex items-center gap-3">
            <Avatar
              size="lg"
              src={group.membership.profileImageUrl || undefined}
              fallback={group.name}
            />
            <div className="flex-1">
              <h2 className="font-semibold">{group.name}</h2>
              <p className="text-sm text-gray-500">
                {group.membership.profileName} ({group.membership.role === 'owner' ? '그룹장' : '멤버'})
              </p>
            </div>
          </div>
          {group.description && (
            <p className="mt-3 text-sm text-gray-600">{group.description}</p>
          )}
        </div>

        {/* 오늘 일기 작성 안내 */}
        {!hasWrittenToday && (
          <div className="border-b border-gray-100 py-4">
            <div className="flex items-center justify-between rounded-lg bg-gray-50 p-4">
              <div>
                <p className="font-medium">오늘의 일기를 작성해보세요</p>
                <p className="text-sm text-gray-500">
                  일기를 작성하면 다른 멤버의 일기를 볼 수 있어요
                </p>
              </div>
              <Link href={`/groups/${publicId}/write`}>
                <Button size="sm">작성하기</Button>
              </Link>
            </div>
          </div>
        )}

        {/* 일기 목록 */}
        {diariesLoading ? (
          <div className="flex items-center justify-center py-16">
            <Spinner size="lg" />
          </div>
        ) : diaries.length === 0 ? (
          <EmptyState
            icon={<PenLine className="h-16 w-16" />}
            title="아직 작성된 일기가 없어요"
            description="첫 번째 일기를 작성해보세요"
            action={
              <Link href={`/groups/${publicId}/write`}>
                <Button>일기 작성하기</Button>
              </Link>
            }
          />
        ) : (
          <div className="divide-y divide-gray-100">
            {diaries.map((diary) => (
              <DiaryCard
                key={diary.id}
                diary={diary}
                canView={canViewOthers || diary.isMine}
                onClick={() => setSelectedDiaryId(diary.id)}
                onDelete={() => handleDeleteDiary(diary.id)}
              />
            ))}
          </div>
        )}
      </PageContainer>

      {/* 플로팅 작성 버튼 */}
      <div className="fixed bottom-20 right-4 z-40">
        <Link href={`/groups/${publicId}/write`}>
          <Button
            className="h-14 w-14 rounded-full shadow-lg"
            aria-label="일기 작성"
          >
            <PenLine className="h-6 w-6" />
          </Button>
        </Link>
      </div>

      {/* 멤버 모달 */}
      <Modal
        isOpen={showMembersModal}
        onClose={() => setShowMembersModal(false)}
        title="멤버"
      >
        <div className="space-y-3">
          {group.members.map((member) => (
            <div key={member.id} className="flex items-center gap-3">
              <Avatar
                size="md"
                src={member.profileImageUrl || undefined}
                fallback={member.profileName}
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-medium">{member.profileName}</p>
                  <StreakBadge streak={member.currentStreak ?? 0} />
                </div>
                <p className="text-xs text-gray-500">
                  {member.role === 'owner' ? '그룹장' : '멤버'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Modal>

      {/* 초대 모달 */}
      <Modal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        title="그룹 초대"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            아래 초대 코드를 공유하여 친구를 초대하세요
          </p>
          <div className="flex items-center gap-2">
            <div className="flex-1 rounded-lg bg-gray-100 px-4 py-3 text-center font-mono text-lg font-semibold tracking-wider">
              {formatCode(group.inviteCode)}
            </div>
            <Button
              variant="secondary"
              onClick={handleCopyInvite}
              aria-label="복사"
            >
              {copiedInvite ? (
                <Check className="h-5 w-5 text-green-600" />
              ) : (
                <Copy className="h-5 w-5" />
              )}
            </Button>
          </div>
          <p className="text-xs text-gray-500 text-center">
            최대 {group.maxMembers}명까지 참여할 수 있어요
          </p>
        </div>
      </Modal>

      {/* 일기 상세 모달 */}
      <DiaryDetailModal
        diaryId={selectedDiaryId}
        onClose={() => setSelectedDiaryId(null)}
      />
    </>
  )
}
