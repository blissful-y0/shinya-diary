'use client'

import { Plus, Users } from 'lucide-react'
import Link from 'next/link'
import { Header } from '@/components/common'
import { PageContainer, EmptyState } from '@/components/common'
import { Button } from '@/components/ui'

/**
 * 그룹 목록 페이지
 * 사용자가 참여 중인 그룹 목록 표시
 */
export default function GroupsPage() {
  // TODO: 실제 그룹 데이터 로드
  const groups: unknown[] = []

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
        {groups.length === 0 ? (
          <EmptyState
            icon={<Users className="h-16 w-16" />}
            title="아직 참여 중인 그룹이 없어요"
            description="새 그룹을 만들거나 초대 링크로 그룹에 참여해보세요"
            action={
              <Link href="/groups/new">
                <Button>첫 그룹 만들기</Button>
              </Link>
            }
          />
        ) : (
          <div className="py-4">
            {/* TODO: 그룹 목록 렌더링 */}
          </div>
        )}
      </PageContainer>
    </>
  )
}
