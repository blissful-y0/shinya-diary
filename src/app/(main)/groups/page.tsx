'use client'

import { Plus, Users, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { Header, PageContainer, EmptyState } from '@/components/common'
import { Button, Card, Avatar, Spinner } from '@/components/ui'
import { useMyGroups } from '@/hooks/useGroups'
import { formatCode } from '@/lib/utils'

/**
 * 그룹 목록 페이지
 * 사용자가 참여 중인 그룹 목록 표시
 */
export default function GroupsPage() {
  const { data: groups, isLoading, error } = useMyGroups()

  return (
    <>
      <Header
        rightAction={
          <Link href="/groups/new">
            <Button variant="ghost" size="icon" aria-label="그룹 만들기">
              <Plus className="h-6 w-6" />
            </Button>
          </Link>
        }
      />

      <PageContainer>
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Spinner size="lg" />
          </div>
        ) : error ? (
          <EmptyState
            title="오류가 발생했습니다"
            description={error instanceof Error ? error.message : '그룹 목록을 불러오는데 실패했습니다'}
          />
        ) : !groups || groups.length === 0 ? (
          <EmptyState
            icon={<Users className="h-16 w-16" />}
            title="아직 참여 중인 그룹이 없어요"
            description="새 그룹을 만들거나 초대 링크로 그룹에 참여해보세요"
            action={
              <div className="flex flex-col gap-2">
                <Link href="/groups/new">
                  <Button>첫 그룹 만들기</Button>
                </Link>
                <Link href="/groups/join">
                  <Button variant="secondary">초대 코드로 참여</Button>
                </Link>
              </div>
            }
          />
        ) : (
          <div className="space-y-3 py-4">
            {groups.map((group) => (
              <Link key={group.id} href={`/groups/${group.publicId}`}>
                <Card className="transition-colors hover:bg-gray-50">
                  <div className="flex items-center gap-4 p-4">
                    <Avatar
                      size="lg"
                      src={group.membership.profileImageUrl || undefined}
                      fallback={group.name}
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold truncate">{group.name}</h3>
                      <p className="text-sm text-gray-500">
                        {group.membership.profileName} · {group.membership.role === 'owner' ? '그룹장' : '멤버'}
                      </p>
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-400 shrink-0" />
                  </div>
                </Card>
              </Link>
            ))}

            {/* 새 그룹 만들기 버튼 */}
            <div className="pt-4 flex gap-2">
              <Link href="/groups/new" className="flex-1">
                <Button variant="secondary" fullWidth>
                  새 그룹 만들기
                </Button>
              </Link>
              <Link href="/groups/join" className="flex-1">
                <Button variant="secondary" fullWidth>
                  코드로 참여
                </Button>
              </Link>
            </div>
          </div>
        )}
      </PageContainer>
    </>
  )
}
